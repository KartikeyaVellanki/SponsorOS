export const typeDefs = /* GraphQL */ `
  scalar JSON

  enum Role {
    BRAND
    SELLER
    ADMIN
  }

  enum DealStatus {
    DRAFT
    SENT
    ACCEPTED
    PAID
    ACTIVE
    COMPLETED
  }

  enum PaymentStatus {
    PENDING
    SUCCEEDED
    FAILED
  }

  type User {
    id: ID!
    email: String!
    name: String
    role: Role!
  }

  type Organization {
    id: ID!
    name: String!
    type: String!
  }

  type CampaignBrief {
    id: ID!
    name: String!
    goals: [String!]!
    audience: String!
    budget: Int!
    geo: [String!]!
    categories: [String!]!
  }

  type Listing {
    id: ID!
    title: String!
    description: String!
    category: String!
    price: Int!
    geo: [String!]!
    matchScore: Float!
    organization: Organization!
    assets: [Asset!]!
    audienceProfile: AudienceProfile
    performances: [PastPerformance!]!
    placerInsights: JSON
  }

  type Asset {
    id: ID!
    type: String!
    url: String!
    width: Int
    height: Int
  }

  type AudienceProfile {
    id: ID!
    demographics: JSON!
    interests: [String!]!
    regions: [String!]!
    audienceSize: Int!
  }

  type PastPerformance {
    id: ID!
    impressions: Int!
    engagement: Float!
    conversions: Int!
    cpm: Float!
    createdAt: String!
  }

  type ListingMatch {
    listing: Listing!
    score: Float!
    factors: [MatchFactor!]!
  }

  type MatchFactor {
    key: String!
    label: String!
    weight: Float!
  }

  type ListingResult {
    nodes: [Listing!]!
    totalCount: Int!
    hasMore: Boolean!
  }

  type Thread {
    id: ID!
    listing: Listing
    participants: [User!]!
    messages: JSON!
  }

  type Offer {
    id: ID!
    listing: Listing!
    status: DealStatus!
    summary: String
    total: Int!
    lineItems: [OfferLineItem!]!
    roiSnapshots: [ROISnapshot!]!
  }

  type OfferLineItem {
    id: ID!
    title: String!
    description: String
    quantity: Int!
    unitPrice: Int!
  }

  type Deal {
    id: ID!
    offer: Offer!
    status: DealStatus!
    stage: String!
    payments: [Payment!]!
    notes: [Note!]!
  }

  type Note {
    id: ID!
    body: String!
    author: User!
    createdAt: String!
  }

  type Payment {
    id: ID!
    status: PaymentStatus!
    amount: Int!
    stripeSessionId: String
  }

  type ActivityEvent {
    id: ID!
    type: String!
    message: String!
    meta: JSON!
    createdAt: String!
  }

  type ROISnapshot {
    id: ID!
    expected: Float!
    lowerBound: Float!
    upperBound: Float!
    confidence: Float!
    factors: JSON!
  }

  input CampaignBriefInput {
    name: String!
    goals: [String!]!
    audience: String!
    budget: Int!
    geo: [String!]!
    categories: [String!]!
    organizationId: ID!
  }

  input ListingInput {
    id: ID
    title: String!
    description: String!
    category: String!
    price: Int!
    geo: [String!]!
    organizationId: ID!
  }

  input OfferLineItemInput {
    title: String!
    description: String
    quantity: Int!
    unitPrice: Int!
  }

  input OfferInput {
    listingId: ID!
    campaignBriefId: ID
    lineItems: [OfferLineItemInput!]!
  }

  type SyncResult {
    success: Boolean!
    message: String!
    count: Int!
  }

  type Query {
    me: User
    listings(search: String, category: String, geo: String, take: Int = 12, skip: Int = 0): ListingResult!
    listing(id: ID!): Listing
    recommendedListings(campaignId: ID!): [ListingMatch!]!
    similarListings(listingId: ID!): [ListingMatch!]!
    deals: [Deal!]!
    deal(id: ID!): Deal
    offer(id: ID!): Offer
    roi(offerId: ID!): ROISnapshot
  }

  type Mutation {
    upsertCampaignBrief(input: CampaignBriefInput!): CampaignBrief!
    saveListing(input: ListingInput!): Listing!
    createThread(listingId: ID!, participantIds: [ID!]!): Thread!
    createOffer(input: OfferInput!): Offer!
    updateOffer(id: ID!, input: OfferInput!): Offer!
    sendOffer(id: ID!): Offer!
    acceptOffer(id: ID!): Deal!
    createCheckoutSession(dealId: ID!): Payment!
    addNote(dealId: ID!, body: String!): Note!
    syncSanityNow: SyncResult!
    generateProposalSummary(offerId: ID!): String!
  }
`;
