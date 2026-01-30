import type { Listing, Offer } from '@prisma/client';

export type ROIFactor = {
  key: string;
  label: string;
  weight: number;
  impact: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const estimateROI = (listing: Listing, offer: Offer, opts?: { audienceFit?: number }) => {
  const offerCost = offer.total || listing.price || 1;
  const listPrice = listing.price || offerCost;
  const strength = clamp(listing.matchScore ?? 0.72, 0.3, 0.98);
  const audienceFit = clamp(opts?.audienceFit ?? 0.78, 0.35, 0.98);

  // Paying meaningfully above the list price lowers predicted efficiency and increases uncertainty.
  const priceRatio = clamp(offerCost / Math.max(1, listPrice), 0.5, 2.5);
  const overpayPenalty = clamp(priceRatio - 1, 0, 1);

  // Baseline ROI multiple (1.0 = breakeven). This stays deterministic and explainable.
  const baseROI = clamp(1.35 + (strength - 0.7) * 1.2 + (audienceFit - 0.7) * 0.6 - overpayPenalty * 0.5, 0.75, 3.2);

  const factors: ROIFactor[] = [
    { key: 'geo_fit', label: 'Geo fit', weight: 0.22, impact: clamp((strength - 0.6) * 0.25, -0.08, 0.18) },
    { key: 'category_fit', label: 'Category fit', weight: 0.2, impact: clamp((strength - 0.55) * 0.22, -0.08, 0.16) },
    { key: 'audience_overlap', label: 'Audience overlap', weight: 0.2, impact: clamp((audienceFit - 0.55) * 0.28, -0.1, 0.2) },
    { key: 'price_fit', label: 'Price fit', weight: 0.18, impact: clamp(-overpayPenalty * 0.22, -0.2, 0.08) },
    { key: 'performance', label: 'Past performance', weight: 0.2, impact: clamp((strength - 0.6) * 0.3, -0.08, 0.22) },
  ];

  const weightedLift = factors.reduce((sum, factor) => sum + factor.weight * factor.impact, 0);
  const expectedReturn = clamp(baseROI * (1 + weightedLift), 0.6, 4.0);

  const confidence = clamp(
    0.62 + (strength - 0.55) * 0.35 + (audienceFit - 0.6) * 0.15 - overpayPenalty * 0.12,
    0.55,
    0.92,
  );

  // Confidence band gets tighter as confidence increases.
  const band = clamp(0.34 - (confidence - 0.55) * 0.5, 0.12, 0.32);
  const lowerBound = clamp(expectedReturn * (1 - band), 0, 10);
  const upperBound = clamp(expectedReturn * (1 + band), 0, 10);

  return {
    expectedReturn: Number(expectedReturn.toFixed(2)),
    lowerBound: Number(lowerBound.toFixed(2)),
    upperBound: Number(upperBound.toFixed(2)),
    confidence: Number(confidence.toFixed(2)),
    factors,
  };
};
