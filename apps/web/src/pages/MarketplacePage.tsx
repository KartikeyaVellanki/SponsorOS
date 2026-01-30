import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchGraphQL } from '@/lib/api';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { MarketplaceTable } from '@/components/marketplace/MarketplaceTable';
import { ListingCardSkeleton } from '@/components/skeleton/ListingCardSkeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/empty/EmptyState';
import { useDemoMode } from '@/hooks/useDemoMode';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WhyMatchesPanel } from '@/components/why/WhyMatchesPanel';

type ListingNode = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  geo: string[];
  matchScore?: number | null;
  assets?: Array<{ url: string }> | null;
};

type RecommendedListing = {
  listing: ListingNode;
  score: number;
  factors: Array<{ key: string; label: string; weight: number }>;
};

const MarketplacePage = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const demo = useDemoMode();
  const [campaignId] = useState(() => localStorage.getItem('sponsoros-campaign-id') || '');

  const { data, isLoading, error } = useQuery({
    queryKey: ['listings', search, category, demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{
        listings: { nodes: ListingNode[] };
      }>(
        `query Listings($search: String, $category: String) {
          listings(search: $search, category: $category) {
            nodes { id title description category price geo matchScore assets { url } }
          }
        }`,
        { search: search || null, category: category || null },
        demo,
      );
      return result.listings.nodes;
    },
  });

  const listings = data || [];

  const { data: recommended } = useQuery({
    queryKey: ['recommended', campaignId, demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{ recommendedListings: RecommendedListing[] }>(
        `query Recommended($campaignId: ID!) {
          recommendedListings(campaignId: $campaignId) {
            listing { id title description category price geo matchScore assets { url } }
            score
            factors { key label weight }
          }
        }`,
        { campaignId },
        demo,
      );
      return result.recommendedListings;
    },
    enabled: Boolean(campaignId),
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl">Marketplace</h2>
        <p className="text-sm text-subtext">Curated sponsorships matched to your campaign goals.</p>
      </div>
      {recommended && recommended.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Recommended for your campaign</h3>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {recommended.slice(0, 3).map((item) => (
              <div key={item.listing.id} className="space-y-3">
                <ListingCard
                  listing={{
                    id: item.listing.id,
                    title: item.listing.title,
                    description: item.listing.description,
                    category: item.listing.category,
                    price: item.listing.price,
                    matchScore: item.score,
                    geo: item.listing.geo,
                    image: item.listing.assets?.[0]?.url,
                  }}
                />
                <WhyMatchesPanel factors={item.factors} />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-4">
        <Input
          placeholder="Search listings, categories, or keywords"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="max-w-xs">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All categories</SelectItem>
            <SelectItem value="Technology">Technology</SelectItem>
            <SelectItem value="Wellness">Wellness</SelectItem>
            <SelectItem value="Fitness">Fitness</SelectItem>
            <SelectItem value="Gaming">Gaming</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      )}
      {error && (
        <EmptyState
          title="Marketplace unavailable"
          description="We could not load listings. Check the API connection or try again."
        />
      )}
      {!isLoading && !error && listings.length === 0 && (
        <EmptyState
          title="No listings found"
          description="Try adjusting your search or filters to see more inventory."
        />
      )}
      {!isLoading && !error && listings.length > 0 && (
        <Tabs defaultValue="cards">
          <TabsList>
            <TabsTrigger value="cards">Cards</TabsTrigger>
            <TabsTrigger value="table">Table</TabsTrigger>
          </TabsList>
          <TabsContent value="cards">
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={{
                    id: listing.id,
                    title: listing.title,
                    description: listing.description,
                    category: listing.category,
                    price: listing.price,
                    matchScore: listing.matchScore || 0.86,
                    geo: listing.geo,
                    image: listing.assets?.[0]?.url,
                  }}
                />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="table">
            <MarketplaceTable
              data={listings.map((listing) => ({
                id: listing.id,
                title: listing.title,
                category: listing.category,
                geo: listing.geo,
                price: listing.price,
                matchScore: listing.matchScore || 0.86,
              }))}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default MarketplacePage;
