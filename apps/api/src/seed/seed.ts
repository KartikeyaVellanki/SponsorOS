import { prisma } from '../config/prisma';
import { upsertListingVector } from '../integrations/pinecone';

const listingsSeed = [
  {
    title: 'PulsePod | Fitness Creators Collective',
    description: 'High-intent fitness audiences across YouTube + IG with proven CPA efficiency.',
    category: 'Fitness',
    price: 24000,
    geo: ['United States', 'Canada'],
  },
  {
    title: 'NeonAtlas | Urban Tech Podcast',
    description: 'Weekly tech + culture show for city builders and smart mobility brands.',
    category: 'Technology',
    price: 18000,
    geo: ['United States', 'United Kingdom'],
  },
  {
    title: 'Glacier Drift | Adventure Documentary Series',
    description: 'Premium cinematic content with expedition audiences and outdoor retail buyers.',
    category: 'Outdoor',
    price: 32000,
    geo: ['United States', 'Germany'],
  },
  {
    title: 'Flux Arena | Esports Tournament Stream',
    description: 'Monthly livestream events with high retention Gen-Z viewers.',
    category: 'Gaming',
    price: 28000,
    geo: ['United States', 'Brazil'],
  },
  {
    title: 'Sage & Signal | Wellness Newsletter',
    description: 'Curated wellness insights with 45% open rate and premium sponsors.',
    category: 'Wellness',
    price: 12000,
    geo: ['United States'],
  },
  {
    title: 'CivicLoop | Mobility Events',
    description: 'Live events for transit leaders and urban innovators.',
    category: 'Mobility',
    price: 22000,
    geo: ['United States', 'Netherlands'],
  },
  {
    title: 'NovaMint | Web3 Creator Studio',
    description: 'Creator network focused on fintech, web3, and AI-forward audiences.',
    category: 'Finance',
    price: 26000,
    geo: ['United States', 'Singapore'],
  },
  {
    title: 'PrismPlay | Youth Sports Platform',
    description: 'National tournaments + digital coverage. Strong family decision-maker reach.',
    category: 'Sports',
    price: 15000,
    geo: ['United States'],
  },
  {
    title: 'Orbital Kitchens | Food Innovation Series',
    description: 'Short-form culinary innovation stories with high completion rate.',
    category: 'Food',
    price: 14000,
    geo: ['United States', 'France'],
  },
  {
    title: 'DeepSignal | B2B SaaS Roundtables',
    description: 'Invite-only executive roundtables with enterprise SaaS buyers.',
    category: 'B2B',
    price: 35000,
    geo: ['United States', 'Canada'],
  },
];

const run = async () => {
  await prisma.payment.deleteMany();
  await prisma.note.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.rOISnapshot.deleteMany();
  await prisma.offerLineItem.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.thread.deleteMany();
  await prisma.pastPerformance.deleteMany();
  await prisma.audienceProfile.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.campaignBrief.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  const brandOrg = await prisma.organization.create({
    data: { name: 'NovaPulse Labs', type: 'BRAND' },
  });
  const sellerOrg = await prisma.organization.create({
    data: { name: 'Horizon Media Collective', type: 'SELLER' },
  });

  const brandUser = await prisma.user.create({
    data: { email: 'brand@sponsoros.dev', name: 'Avery Brand', role: 'BRAND' },
  });
  const sellerUser = await prisma.user.create({
    data: { email: 'seller@sponsoros.dev', name: 'Jordan Seller', role: 'SELLER' },
  });
  const adminUser = await prisma.user.create({
    data: { email: 'admin@sponsoros.dev', name: 'Riley Admin', role: 'ADMIN' },
  });

  await prisma.membership.createMany({
    data: [
      { userId: brandUser.id, organizationId: brandOrg.id, role: 'BRAND' },
      { userId: sellerUser.id, organizationId: sellerOrg.id, role: 'SELLER' },
      { userId: adminUser.id, organizationId: brandOrg.id, role: 'ADMIN' },
    ],
  });

  const listingRecords = [] as Array<{ id: string }>;
  for (const listing of listingsSeed) {
    const created = await prisma.listing.create({
      data: {
        ...listing,
        matchScore: Number((0.7 + Math.random() * 0.25).toFixed(2)),
        organizationId: sellerOrg.id,
        assets: {
          create: [
            {
              type: 'image',
              url: `https://images.unsplash.com/${Math.random().toString(36).slice(2)}?auto=format&fit=crop&w=900&q=80`,
              width: 900,
              height: 600,
            },
          ],
        },
        audienceProfile: {
          create: {
            demographics: { core: '25-34', split: { female: 0.52, male: 0.46 } },
            interests: ['Innovation', 'Lifestyle', listing.category],
            regions: listing.geo,
            audienceSize: Math.floor(200000 + Math.random() * 800000),
          },
        },
        performances: {
          create: [
            {
              impressions: Math.floor(1200000 + Math.random() * 3000000),
              engagement: Number((0.04 + Math.random() * 0.06).toFixed(2)),
              conversions: Math.floor(2000 + Math.random() * 4000),
              cpm: Number((18 + Math.random() * 12).toFixed(2)),
            },
          ],
        },
      },
    });
    listingRecords.push({ id: created.id });
    await upsertListingVector(created.id, `${created.title} ${created.category}`);
  }

  const campaign = await prisma.campaignBrief.create({
    data: {
      name: 'Q2 Brand Lift Sprint',
      goals: ['Awareness', 'Trial', 'Retail lift'],
      audience: 'Urban millennials interested in wellness + technology',
      budget: 80000,
      geo: ['United States', 'Canada'],
      categories: ['Wellness', 'Technology', 'Fitness'],
      organizationId: brandOrg.id,
    },
  });

  const offer = await prisma.offer.create({
    data: {
      listingId: listingRecords[0].id,
      campaignBriefId: campaign.id,
      createdById: brandUser.id,
      total: 32000,
      lineItems: {
        create: [
          { title: 'Hero placement', quantity: 1, unitPrice: 18000 },
          { title: 'Integrated content', quantity: 2, unitPrice: 7000 },
        ],
      },
    },
  });

  await prisma.deal.create({
    data: {
      offerId: offer.id,
      organizationId: brandOrg.id,
      status: 'SENT',
      stage: 'Negotiation',
    },
  });

  console.log('Seed data created.');
};

run()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
