import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export type MatchFactor = {
  key: string;
  label: string;
  weight: number;
};

const factorDescriptions: Record<string, string> = {
  geo_fit: 'Audience geography lines up with your target regions and retail footprint.',
  category_fit: 'Listing content category aligns with your brand positioning.',
  audience_overlap: 'High overlap with your core buyer personas.',
  price_fit: 'Pricing lines up with budget and expected CPM benchmarks.',
  performance: 'Past campaigns show strong retention and conversions.',
};

export const WhyMatchesPanel = ({ factors }: { factors: MatchFactor[] }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<MatchFactor | null>(null);

  return (
    <div className="rounded-2xl border border-border bg-panel/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold">Why this matches</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setActive(factors[0]);
            setOpen(true);
          }}
        >
          Learn more
        </Button>
      </div>
      <TooltipProvider>
        <div className="flex flex-wrap gap-2">
          {factors.map((factor) => (
            <Tooltip key={factor.key}>
              <TooltipTrigger asChild>
                <Badge
                  variant="accent"
                  className="cursor-pointer"
                  onClick={() => {
                    setActive(factor);
                    setOpen(true);
                  }}
                >
                  {factor.label} · {(factor.weight * 100).toFixed(0)}%
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{factorDescriptions[factor.key] || 'Explainability factor.'}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{active?.label}</DialogTitle>
            <DialogDescription>{factorDescriptions[active?.key || '']}</DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-card/80 p-4 text-sm text-subtext">
            Weight impact: {(active?.weight || 0) * 100}% · Model confidence tier: High
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
