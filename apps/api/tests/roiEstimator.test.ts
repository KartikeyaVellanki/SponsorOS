import { describe, it, expect } from 'vitest';
import { estimateROI } from '../src/services/roi';
import type { Listing, Offer } from '@prisma/client';

const listing: Listing = {
  id: 'listing1',
  title: 'Test',
  description: 'Test',
  category: 'Tech',
  price: 12000,
  geo: ['United States'],
  matchScore: 0.8,
  organizationId: 'org1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const offer: Offer = {
  id: 'offer1',
  listingId: 'listing1',
  campaignBriefId: null,
  createdById: 'user1',
  status: 'DRAFT',
  summary: null,
  total: 20000,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('estimateROI', () => {
  it('returns expected bounds and confidence', () => {
    const roi = estimateROI(listing, offer);
    expect(roi.expectedReturn).toBeGreaterThan(0);
    expect(roi.lowerBound).toBeLessThanOrEqual(roi.expectedReturn);
    expect(roi.upperBound).toBeGreaterThanOrEqual(roi.expectedReturn);
    expect(roi.confidence).toBeGreaterThan(0.5);
  });
});
