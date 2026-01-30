import { createClient } from '@sanity/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { upsertListingVector } from './pinecone';

type SanityAssetRef = { url?: string | null };

type SanityListing = {
  _id: string;
  title: string;
  description: string;
  category: string;
  price?: number | null;
  geo?: string[] | null;
  assets?: SanityAssetRef[] | null;
};

const client = env.SANITY_PROJECT_ID && env.SANITY_DATASET
  ? createClient({
      projectId: env.SANITY_PROJECT_ID,
      dataset: env.SANITY_DATASET,
      apiVersion: '2023-10-01',
      token: env.SANITY_TOKEN,
      useCdn: false,
    })
  : null;

export const fetchSanityListings = async (): Promise<SanityListing[]> => {
  if (!client) return [];
  return client.fetch(
    `*[_type == "listing"]{_id,title,description,category,price,geo,assets[]->{url}}`,
  );
};

export const syncSanityListings = async () => {
  const listings = await fetchSanityListings();
  if (!listings.length) return { count: 0 };
  const org = await prisma.organization.findFirst({ where: { type: 'SELLER' } });
  if (!org) return { count: 0 };
  let count = 0;
  for (const listing of listings) {
    const record = await prisma.listing.upsert({
      where: { id: listing._id },
      update: {
        title: listing.title,
        description: listing.description,
        category: listing.category,
        price: listing.price || 5000,
        geo: listing.geo || ['Global'],
      },
      create: {
        id: listing._id,
        title: listing.title,
        description: listing.description,
        category: listing.category,
        price: listing.price || 5000,
        geo: listing.geo || ['Global'],
        organizationId: org.id,
      },
    });
    if (listing.assets?.length) {
      await prisma.asset.deleteMany({ where: { listingId: record.id } });
      await prisma.asset.createMany({
        data: listing.assets
          .filter((asset) => Boolean(asset?.url))
          .map((asset) => ({
            listingId: record.id,
            type: 'image',
            url: asset.url || '',
          })),
      });
    }
    await upsertListingVector(record.id, `${record.title} ${record.category}`);
    count += 1;
  }
  return { count };
};
