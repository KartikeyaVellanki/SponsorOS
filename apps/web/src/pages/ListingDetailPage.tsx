import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchGraphQL } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapSection } from '@/components/marketplace/MapSection';
import { WhyMatchesPanel } from '@/components/why/WhyMatchesPanel';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDemoMode } from '@/hooks/useDemoMode';

type ListingAsset = {
  id: string;
  type: string;
  url: string;
  width?: number | null;
  height?: number | null;
};

type ListingAudienceProfile = {
  audienceSize: number;
  interests: string[];
  regions: string[];
  demographics: unknown;
};

type ListingPerformance = { impressions: number; engagement: number; conversions: number; cpm: number };

type PlacerInsights = { footTrafficIndex?: number; affinityBrands?: string[] };

type ListingDetail = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  geo: string[];
  matchScore?: number | null;
  assets: ListingAsset[];
  audienceProfile?: ListingAudienceProfile | null;
  performances?: ListingPerformance[] | null;
  placerInsights?: PlacerInsights | null;
};

type SimilarListing = {
  listing: {
    id: string;
    title: string;
    description: string;
    category: string;
    price: number;
    geo: string[];
    matchScore?: number | null;
  };
  score: number;
};

const ListingDetailPage = () => {
  const { id } = useParams();
  const demo = useDemoMode();

  const { data } = useQuery({
    queryKey: ['listing', id, demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{
        listing: ListingDetail;
      }>(
        `query Listing($id: ID!) {
          listing(id: $id) {
            id title description category price geo matchScore
            assets { id type url width height }
            audienceProfile { audienceSize interests regions demographics }
            performances { impressions engagement conversions cpm }
            placerInsights
          }
        }`,
        { id },
        demo,
      );
      return result.listing;
    },
  });

  const { data: similar } = useQuery({
    queryKey: ['similar', id, demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{
        similarListings: SimilarListing[];
      }>(
        `query Similar($listingId: ID!) {
          similarListings(listingId: $listingId) {
            listing { id title description category price geo matchScore }
            score
            factors { key label weight }
          }
        }`,
        { listingId: id },
        demo,
      );
      return result.similarListings;
    },
    enabled: !!id,
  });

  if (!data) {
    return <div className="text-sm text-subtext">Loading listing...</div>;
  }

  const factors = [
    { key: 'geo_fit', label: 'Geo fit', weight: 0.22 },
    { key: 'category_fit', label: 'Category fit', weight: 0.2 },
    { key: 'audience_overlap', label: 'Audience overlap', weight: 0.2 },
    { key: 'price_fit', label: 'Price fit', weight: 0.18 },
    { key: 'performance', label: 'Performance', weight: 0.2 },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <Badge variant="accent">{data.category}</Badge>
          <h2 className="mt-3 font-display text-3xl">{data.title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-subtext">{data.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {data.geo.map((region: string) => (
              <Badge key={region}>{region}</Badge>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-5 text-right">
          <p className="text-xs text-subtext">Starting from</p>
          <p className="text-2xl font-semibold text-text">${data.price.toLocaleString()}</p>
          <Button className="mt-4" asChild>
            <a href="/offer-builder">Generate Offer</a>
          </Button>
        </div>
      </div>

      <WhyMatchesPanel factors={factors} />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-border bg-panel/60 p-6">
          <h3 className="text-lg font-semibold">Audience profile</h3>
          <p className="mt-2 text-sm text-subtext">
            Audience size: {data.audienceProfile?.audienceSize?.toLocaleString() || '—'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {data.audienceProfile?.interests?.map((interest: string) => (
              <Badge key={interest} variant="default">
                {interest}
              </Badge>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-panel/60 p-6">
          <h3 className="text-lg font-semibold">Past performance</h3>
          <p className="mt-2 text-sm text-subtext">Latest campaign highlights.</p>
          <div className="mt-4 space-y-2 text-sm text-subtext">
            <div>Impressions: {data.performances?.[0]?.impressions?.toLocaleString() || '—'}</div>
            <div>Engagement rate: {data.performances?.[0]?.engagement || '—'}</div>
            <div>Conversions: {data.performances?.[0]?.conversions || '—'}</div>
            <div>CPM: ${data.performances?.[0]?.cpm || '—'}</div>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-panel/60 p-6">
          <h3 className="text-lg font-semibold">Placer insights</h3>
          <p className="mt-2 text-sm text-subtext">Foot traffic and affinity signals (mock).</p>
          <div className="mt-4 space-y-2 text-sm text-subtext">
            <div>Foot traffic index: {data.placerInsights?.footTrafficIndex ?? '—'}</div>
            <div>Affinity brands: {(data.placerInsights?.affinityBrands || []).join(', ') || '—'}</div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Assets</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>Dimensions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.assets.map((asset) => (
              <TableRow key={asset.id}>
                <TableCell>{asset.type}</TableCell>
                <TableCell className="text-subtext">{asset.url}</TableCell>
                <TableCell>
                  {asset.width && asset.height ? `${asset.width}x${asset.height}` : '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Geo coverage</h3>
        <MapSection geo={data.geo} />
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Similar listings</h3>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {(similar || []).map((item) => (
            <ListingCard
              key={item.listing.id}
              listing={{
                id: item.listing.id,
                title: item.listing.title,
                description: item.listing.description,
                category: item.listing.category,
                price: item.listing.price,
                matchScore: item.score,
                geo: item.listing.geo,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ListingDetailPage;
