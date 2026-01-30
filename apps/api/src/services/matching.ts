import type { Listing } from '@prisma/client';

export const computeMatchFactors = (listing: Listing) => {
  // Deterministic weights that shift slightly based on how strong the listing looks (matchScore).
  const strength = Math.max(0, Math.min(1, listing.matchScore ?? 0));
  const bias = (strength - 0.5) * 0.08; // +/- 0.04

  const raw = [
    { key: 'geo_fit', label: 'Geo fit', weight: 0.22 + bias },
    { key: 'category_fit', label: 'Category fit', weight: 0.2 + bias / 2 },
    { key: 'audience_overlap', label: 'Audience overlap', weight: 0.2 + bias },
    { key: 'price_fit', label: 'Price fit', weight: 0.18 - bias / 2 },
    { key: 'performance', label: 'Performance', weight: 0.2 - bias * 2 },
  ];

  const total = raw.reduce((sum, factor) => sum + factor.weight, 0) || 1;
  return raw.map((factor) => ({ ...factor, weight: Number((factor.weight / total).toFixed(2)) }));
};

export const computeMatchScore = (listing: Listing) => {
  const base = 0.72 + (listing.matchScore || 0) * 0.01;
  return Number(Math.min(0.98, base).toFixed(2));
};
