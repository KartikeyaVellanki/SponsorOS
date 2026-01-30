import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export type ListingCardData = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  matchScore: number;
  geo: string[];
  image?: string;
};

export const ListingCard = ({ listing }: { listing: ListingCardData }) => {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.25 }}>
      <Card className="group relative overflow-hidden border-white/10 bg-card/60">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-accent/10 opacity-0 transition group-hover:opacity-100" />
        <div className="relative p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-text">{listing.title}</h3>
              <p className="mt-1 text-xs text-subtext">{listing.category}</p>
            </div>
            <Badge variant="accent">Match {Math.round(listing.matchScore * 100)}%</Badge>
          </div>
          <p className="mt-3 text-sm text-subtext line-clamp-3">{listing.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {listing.geo.slice(0, 2).map((region) => (
              <Badge key={region} variant="default">
                {region}
              </Badge>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-subtext">Starting from</p>
              <p className="text-lg font-semibold text-text">${listing.price.toLocaleString()}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to={`/marketplace/${listing.id}`}>View</Link>
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
