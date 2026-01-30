import fetch from 'node-fetch';
import { env } from '../config/env';

export type PlacerInsights = {
  footTrafficIndex: number;
  affinityBrands: string[];
  topLocations: string[];
  source: 'mock' | 'placer';
};

const mockInsights = (geo: string[]): PlacerInsights => ({
  footTrafficIndex: 72,
  affinityBrands: ['Nike', 'Apple', 'Patagonia'],
  topLocations: geo.length ? geo : ['United States', 'Canada'],
  source: 'mock',
});

const placerBaseUrl = () => (env.PLACER_BASE_URL?.trim() ? env.PLACER_BASE_URL.trim() : 'https://api.placer.ai');

/**
 * Placer integration:
 * - If keys are missing: return deterministic mock (demo-friendly).
 * - If keys exist: attempt a real call and fall back to mock on error so the product never breaks.
 *
 * We keep this as the only integration surface so swapping endpoints/fields is localized.
 */
export const fetchPlacerInsights = async (geo: string[]): Promise<PlacerInsights> => {
  if (!env.PLACER_API_KEY) return mockInsights(geo);

  try {
    // The real Placer API is partner-access only and endpoint shapes vary by plan.
    // This request is intentionally conservative: if it fails, we degrade gracefully.
    const url = new URL('/v1/insights', placerBaseUrl());
    if (geo.length) url.searchParams.set('geo', geo.join(','));

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${env.PLACER_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      return mockInsights(geo);
    }

    const json = (await res.json()) as Partial<PlacerInsights>;
    return {
      footTrafficIndex: typeof json.footTrafficIndex === 'number' ? json.footTrafficIndex : 72,
      affinityBrands: Array.isArray(json.affinityBrands) ? json.affinityBrands : ['Nike', 'Apple'],
      topLocations: Array.isArray(json.topLocations) ? json.topLocations : geo,
      source: 'placer',
    };
  } catch {
    return mockInsights(geo);
  }
};

