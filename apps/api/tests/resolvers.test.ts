import { describe, it, expect } from 'vitest';
import { resolvers } from '../src/graphql/resolvers';
import type { GraphQLContext } from '../src/graphql/context';

const mockContext = {
  prisma: {
    listing: {
      findMany: async () => [
        {
          id: '1',
          title: 'Listing A',
          description: 'Desc',
          category: 'Tech',
          price: 10000,
          geo: ['United States'],
          matchScore: 0.9,
          organizationId: 'org1',
        },
      ],
      count: async () => 1,
    },
  },
} as unknown as GraphQLContext;

describe('listings resolver', () => {
  it('returns nodes and pagination info', async () => {
    const result = await resolvers.Query.listings({}, { take: 10, skip: 0 }, mockContext);
    expect(result.totalCount).toBe(1);
    expect(result.nodes).toHaveLength(1);
    expect(result.hasMore).toBe(false);
  });
});
