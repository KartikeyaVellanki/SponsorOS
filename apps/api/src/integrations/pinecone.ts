import { Pinecone } from '@pinecone-database/pinecone';
import { env } from '../config/env';

const inMemoryVectors = new Map<string, number[]>();

const pinecone = env.PINECONE_API_KEY && env.PINECONE_INDEX
  ? new Pinecone({ apiKey: env.PINECONE_API_KEY })
  : null;

const vectorForText = (text: string) => {
  const values = new Array(12).fill(0).map((_, idx) => {
    const char = text.charCodeAt(idx % text.length) || 32;
    return (char % 10) / 10;
  });
  return values;
};

export const upsertListingVector = async (listingId: string, text: string) => {
  const vector = vectorForText(text);
  inMemoryVectors.set(listingId, vector);
  if (!pinecone || !env.PINECONE_INDEX) {
    return;
  }
  const index = pinecone.index(env.PINECONE_INDEX);
  await index.upsert([{ id: listingId, values: vector }]);
};

export const querySimilarListings = async (listingId: string, topK = 4) => {
  if (!pinecone || !env.PINECONE_INDEX) {
    const seed = inMemoryVectors.get(listingId);
    if (!seed) return [] as string[];
    const scored = Array.from(inMemoryVectors.entries())
      .filter(([id]) => id !== listingId)
      .map(([id, values]) => {
        const score = values.reduce((sum, v, i) => sum + v * (seed[i] || 0), 0);
        return { id, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((item) => item.id);
    return scored;
  }
  const index = pinecone.index(env.PINECONE_INDEX);
  const query = await index.query({
    vector: inMemoryVectors.get(listingId) ?? vectorForText(listingId),
    topK,
    includeMetadata: false,
  });
  return query.matches?.map((match) => match.id) ?? [];
};
