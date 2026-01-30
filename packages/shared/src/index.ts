import { z } from 'zod';

export const UserRole = z.enum(['BRAND', 'SELLER', 'ADMIN']);
export type UserRole = z.infer<typeof UserRole>;

export const CampaignBriefSchema = z.object({
  name: z.string().min(2),
  goals: z.array(z.string()).min(1),
  audience: z.string().min(2),
  budget: z.number().min(1000),
  geo: z.array(z.string()).min(1),
  categories: z.array(z.string()).min(1),
});
export type CampaignBriefInput = z.infer<typeof CampaignBriefSchema>;

export const OfferLineItemSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  quantity: z.number().min(1),
  unitPrice: z.number().min(0),
});
export type OfferLineItemInput = z.infer<typeof OfferLineItemSchema>;

export const ROIFactorSchema = z.object({
  key: z.string(),
  label: z.string(),
  weight: z.number().min(0).max(1),
  impact: z.number(),
});
export type ROIFactor = z.infer<typeof ROIFactorSchema>;

export const ROISnapshotSchema = z.object({
  expectedReturn: z.number(),
  lowerBound: z.number(),
  upperBound: z.number(),
  confidence: z.number(),
  factors: z.array(ROIFactorSchema),
});
export type ROISnapshot = z.infer<typeof ROISnapshotSchema>;

export const MatchFactorKeys = [
  'geo_fit',
  'category_fit',
  'audience_overlap',
  'price_fit',
  'performance',
] as const;
export type MatchFactorKey = (typeof MatchFactorKeys)[number];

export const ListingMatchSchema = z.object({
  listingId: z.string(),
  score: z.number(),
  factors: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      weight: z.number(),
    }),
  ),
});
export type ListingMatch = z.infer<typeof ListingMatchSchema>;

export const DemoUsers = {
  brand: {
    email: 'brand@sponsoros.dev',
    role: 'BRAND' as UserRole,
  },
  seller: {
    email: 'seller@sponsoros.dev',
    role: 'SELLER' as UserRole,
  },
  admin: {
    email: 'admin@sponsoros.dev',
    role: 'ADMIN' as UserRole,
  },
};

export const FeatureFlags = {
  founderDemoMode: true,
};
