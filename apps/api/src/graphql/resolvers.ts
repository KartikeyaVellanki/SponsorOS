import { GraphQLScalarType, Kind } from 'graphql';
import { Prisma } from '@prisma/client';
import { requireRole, type GraphQLContext } from './context';
import { estimateROI } from '../services/roi';
import { computeMatchFactors, computeMatchScore } from '../services/matching';
import { querySimilarListings, upsertListingVector } from '../integrations/pinecone';
import { syncSanityListings } from '../integrations/sanity';
import { createStripeSession } from '../integrations/stripe';
import { sendEmail } from '../integrations/sendgrid';
import { trackEvent } from '../integrations/mixpanel';
import { getLLM } from '../services/llm';
import { fetchPlacerInsights } from '../integrations/placer';

type OfferLineItemInput = {
  title: string;
  description?: string | null;
  quantity: number;
  unitPrice: number;
};

type OfferInput = {
  listingId: string;
  campaignBriefId?: string | null;
  lineItems: OfferLineItemInput[];
};

const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Arbitrary JSON value',
  parseValue: (value) => value,
  serialize: (value) => value,
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) return ast.value;
    if (ast.kind === Kind.INT) return Number(ast.value);
    if (ast.kind === Kind.OBJECT) return null;
    return null;
  },
});

export const resolvers = {
  JSON: JSONScalar,
  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      if (!ctx.user) return null;
      return ctx.prisma.user.findUnique({ where: { id: ctx.user.id } });
    },
    listings: async (
      _: unknown,
      args: { search?: string; category?: string; geo?: string; take?: number; skip?: number },
      ctx: GraphQLContext,
    ) => {
      const search = args.search?.trim();
      const where: Prisma.ListingWhereInput = {
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: Prisma.QueryMode.insensitive } },
                { description: { contains: search, mode: Prisma.QueryMode.insensitive } },
              ],
            }
          : {}),
        ...(args.category ? { category: args.category } : {}),
        ...(args.geo ? { geo: { has: args.geo } } : {}),
      };

      const [nodes, totalCount] = await Promise.all([
        ctx.prisma.listing.findMany({
          where,
          take: args.take ?? 12,
          skip: args.skip ?? 0,
          include: { assets: true, audienceProfile: true, performances: true, organization: true },
        }),
        ctx.prisma.listing.count({ where }),
      ]);

      return {
        nodes,
        totalCount,
        hasMore: (args.skip ?? 0) + (args.take ?? 12) < totalCount,
      };
    },
    listing: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      return ctx.prisma.listing.findUnique({
        where: { id: args.id },
        include: { assets: true, audienceProfile: true, performances: true, organization: true },
      });
    },
    recommendedListings: async (_: unknown, args: { campaignId: string }, ctx: GraphQLContext) => {
      const campaign = await ctx.prisma.campaignBrief.findUnique({ where: { id: args.campaignId } });
      const listings = await ctx.prisma.listing.findMany({
        where: campaign
          ? { category: { in: campaign.categories }, geo: { hasSome: campaign.geo } }
          : undefined,
        take: 8,
        include: { assets: true, audienceProfile: true, performances: true, organization: true },
      });
      return listings.map((listing) => ({
        listing,
        score: computeMatchScore(listing),
        factors: computeMatchFactors(listing),
      }));
    },
    similarListings: async (_: unknown, args: { listingId: string }, ctx: GraphQLContext) => {
      const ids = await querySimilarListings(args.listingId);
      const listings = await ctx.prisma.listing.findMany({
        where: { id: { in: ids.length ? ids : [args.listingId] } },
        include: { assets: true, audienceProfile: true, performances: true, organization: true },
      });
      return listings
        .filter((listing) => listing.id !== args.listingId)
        .slice(0, 4)
        .map((listing) => ({
          listing,
          score: computeMatchScore(listing),
          factors: computeMatchFactors(listing),
        }));
    },
    deals: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      return ctx.prisma.deal.findMany({
        include: {
          offer: { include: { listing: true, lineItems: true, roiSnapshots: true } },
          payments: true,
          notes: true,
        },
      });
    },
    deal: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN', 'SELLER']);
      return ctx.prisma.deal.findUnique({
        where: { id: args.id },
        include: { offer: { include: { listing: true, lineItems: true, roiSnapshots: true } }, payments: true, notes: true },
      });
    },
    offer: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      return ctx.prisma.offer.findUnique({
        where: { id: args.id },
        include: { listing: true, lineItems: true, roiSnapshots: true },
      });
    },
    roi: async (_: unknown, args: { offerId: string }, ctx: GraphQLContext) => {
      const offer = await ctx.prisma.offer.findUnique({
        where: { id: args.offerId },
        include: { listing: true },
      });
      if (!offer) throw new Error('Offer not found');
      const snapshot = estimateROI(offer.listing, offer);
      const created = await ctx.prisma.rOISnapshot.create({
        data: {
          offerId: offer.id,
          expected: snapshot.expectedReturn,
          lowerBound: snapshot.lowerBound,
          upperBound: snapshot.upperBound,
          confidence: snapshot.confidence,
          factors: snapshot.factors,
        },
      });
      return created;
    },
  },
  Mutation: {
    upsertCampaignBrief: async (
      _: unknown,
      args: { input: Prisma.CampaignBriefUncheckedCreateInput },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      const membership = ctx.user
        ? await ctx.prisma.membership.findFirst({ where: { userId: ctx.user.id } })
        : null;
      return ctx.prisma.campaignBrief.create({
        data: {
          ...args.input,
          organizationId: membership?.organizationId || args.input.organizationId,
        },
      });
    },
    saveListing: async (
      _: unknown,
      args: { input: Prisma.ListingUncheckedCreateInput & { id?: string } },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['SELLER', 'ADMIN']);
      const { id, ...data } = args.input;
      const membership = ctx.user
        ? await ctx.prisma.membership.findFirst({ where: { userId: ctx.user.id } })
        : null;
      if (!data.organizationId && membership) {
        data.organizationId = membership.organizationId;
      }
      const listing = id
        ? await ctx.prisma.listing.update({
            where: { id },
            data,
            include: { assets: true, audienceProfile: true, performances: true, organization: true },
          })
        : await ctx.prisma.listing.create({
            data,
            include: { assets: true, audienceProfile: true, performances: true, organization: true },
          });
      await upsertListingVector(listing.id, `${listing.title} ${listing.category}`);
      return listing;
    },
    createThread: async (
      _: unknown,
      args: { listingId: string; participantIds: string[] },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['BRAND', 'SELLER', 'ADMIN']);
      return ctx.prisma.thread.create({
        data: {
          listingId: args.listingId,
          participants: { connect: args.participantIds.map((id) => ({ id })) },
          messages: [],
        },
        include: { participants: true, listing: true },
      });
    },
    createOffer: async (_: unknown, args: { input: OfferInput }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      if (!ctx.user) throw new Error('Missing user');
      const total = args.input.lineItems.reduce(
        (sum: number, item: OfferLineItemInput) => sum + item.unitPrice * item.quantity,
        0,
      );
      const offer = await ctx.prisma.offer.create({
        data: {
          listingId: args.input.listingId,
          campaignBriefId: args.input.campaignBriefId,
          createdById: ctx.user.id,
          total,
          lineItems: { create: args.input.lineItems },
        },
        include: { listing: true, lineItems: true, roiSnapshots: true },
      });
      return offer;
    },
    updateOffer: async (_: unknown, args: { id: string; input: OfferInput }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      const total = args.input.lineItems.reduce(
        (sum: number, item: OfferLineItemInput) => sum + item.unitPrice * item.quantity,
        0,
      );
      return ctx.prisma.offer.update({
        where: { id: args.id },
        data: {
          listingId: args.input.listingId,
          campaignBriefId: args.input.campaignBriefId,
          total,
          lineItems: {
            deleteMany: {},
            create: args.input.lineItems,
          },
        },
        include: { listing: true, lineItems: true, roiSnapshots: true },
      });
    },
    sendOffer: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      const offer = await ctx.prisma.offer.update({
        where: { id: args.id },
        data: { status: 'SENT' },
        include: { listing: true, lineItems: true, roiSnapshots: true },
      });
      const deal = await ctx.prisma.deal.upsert({
        where: { offerId: offer.id },
        update: { status: 'SENT' },
        create: {
          offerId: offer.id,
          organizationId: offer.listing.organizationId,
          status: 'SENT',
        },
      });
      await sendEmail('seller@sponsoros.dev', 'New offer sent', `Offer ${offer.id} sent.`);
      trackEvent(ctx.user?.id || 'demo', 'offer_sent', { offerId: offer.id, dealId: deal.id });
      return offer;
    },
    acceptOffer: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['SELLER', 'ADMIN']);
      const offer = await ctx.prisma.offer.update({
        where: { id: args.id },
        data: { status: 'ACCEPTED' },
        include: { listing: true },
      });
      const deal = await ctx.prisma.deal.upsert({
        where: { offerId: offer.id },
        update: { status: 'ACCEPTED' },
        create: {
          offerId: offer.id,
          organizationId: offer.listing.organizationId,
          status: 'ACCEPTED',
        },
      });
      return deal;
    },
    createCheckoutSession: async (_: unknown, args: { dealId: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'ADMIN']);
      const deal = await ctx.prisma.deal.findUnique({
        where: { id: args.dealId },
        include: { offer: true },
      });
      if (!deal) throw new Error('Deal not found');
      const session = await createStripeSession(Math.round(deal.offer.total * 0.3), deal.id);
      const demoSession = session.id?.startsWith('demo_session_');
      const payment = await ctx.prisma.payment.create({
        data: {
          dealId: deal.id,
          amount: Math.round(deal.offer.total * 0.3),
          status: demoSession ? 'SUCCEEDED' : 'PENDING',
          stripeSessionId: session.id,
        },
      });
      if (demoSession) {
        await ctx.prisma.deal.update({ where: { id: deal.id }, data: { status: 'PAID' } });
      }
      return payment;
    },
    addNote: async (_: unknown, args: { dealId: string; body: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['BRAND', 'SELLER', 'ADMIN']);
      const membership = ctx.user
        ? await ctx.prisma.membership.findFirst({ where: { userId: ctx.user.id } })
        : null;
      return ctx.prisma.note.create({
        data: {
          dealId: args.dealId,
          organizationId: membership?.organizationId ?? '',
          authorId: ctx.user?.id ?? '',
          body: args.body,
        },
        include: { author: true },
      });
    },
    syncSanityNow: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      requireRole(ctx, ['ADMIN']);
      const result = await syncSanityListings();
      trackEvent(ctx.user?.id || 'demo', 'sanity_sync', { count: result.count });
      return { success: true, message: 'Synced listings', count: result.count };
    },
    generateProposalSummary: async (_: unknown, args: { offerId: string }, ctx: GraphQLContext) => {
      const offer = await ctx.prisma.offer.findUnique({
        where: { id: args.offerId },
        include: { listing: true, lineItems: true },
      });
      if (!offer) throw new Error('Offer not found');
      const llm = getLLM();
      const prompt = `Summarize a sponsorship proposal for ${offer.listing.title}. Total $${offer.total}. Line items: ${offer.lineItems
        .map((item) => `${item.title} x${item.quantity}`)
        .join(', ')}.`;
      const summary = await llm.generate(prompt);
      return summary;
    },
  },
  Listing: {
    organization: (parent: { organizationId: string }, _: unknown, ctx: GraphQLContext) =>
      ctx.prisma.organization.findUnique({ where: { id: parent.organizationId } }),
    placerInsights: (parent: { geo?: string[] | null }) => fetchPlacerInsights(parent.geo || []),
  },
  Thread: {
    participants: (parent: { participants?: Array<{ id: string }> }, _: unknown, ctx: GraphQLContext) =>
      ctx.prisma.user.findMany({
        where: { id: { in: parent.participants?.map((p) => p.id) || [] } },
      }),
  },
  Deal: {
    offer: (parent: { offerId: string }, _: unknown, ctx: GraphQLContext) =>
      ctx.prisma.offer.findUnique({
        where: { id: parent.offerId },
        include: { listing: true, lineItems: true, roiSnapshots: true },
      }),
  },
  Offer: {
    listing: (parent: { listingId: string }, _: unknown, ctx: GraphQLContext) =>
      ctx.prisma.listing.findUnique({
        where: { id: parent.listingId },
        include: { assets: true, audienceProfile: true, performances: true, organization: true },
      }),
  },
  Note: {
    author: (parent: { authorId: string }, _: unknown, ctx: GraphQLContext) =>
      ctx.prisma.user.findUnique({ where: { id: parent.authorId } }),
  },
};
