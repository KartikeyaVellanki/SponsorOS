import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { fetchGraphQL } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDemoMode } from '@/hooks/useDemoMode';
import { toast } from 'sonner';

const schema = z.object({
  listingId: z.string().min(1),
  lineItems: z.array(
    z.object({
      title: z.string().min(2),
      quantity: z.coerce.number().min(1),
      unitPrice: z.coerce.number().min(0),
    }),
  ),
});

type FormValues = z.infer<typeof schema>;

type ListingOption = { id: string; title: string; category: string; price: number };

const OfferBuilderPage = () => {
  const [step, setStep] = useState(0);
  const demo = useDemoMode();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      listingId: '',
      lineItems: [
        { title: 'Hero placement', quantity: 1, unitPrice: 18000 },
        { title: 'Integrated content', quantity: 2, unitPrice: 7000 },
      ],
    },
  });

  const { data: listings } = useQuery({
    queryKey: ['offer-listings', demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{
        listings: { nodes: ListingOption[] };
      }>(
        `query Listings { listings { nodes { id title category price } } }`,
        {},
        demo,
      );
      return result.listings.nodes;
    },
  });

  const lineItems = form.watch('lineItems');
  const total = useMemo(() => {
    return lineItems.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);
  }, [lineItems]);

  const createOffer = useMutation({
    mutationFn: async (values: FormValues) => {
      const created = await fetchGraphQL<{ createOffer: { id: string; total: number } }>(
        `mutation CreateOffer($input: OfferInput!) {
          createOffer(input: $input) { id total }
        }`,
        {
          input: {
            listingId: values.listingId,
            campaignBriefId: null,
            lineItems: values.lineItems,
          },
        },
        demo,
      );
      await fetchGraphQL(
        `mutation SendOffer($id: ID!) { sendOffer(id: $id) { id status } }`,
        { id: created.createOffer.id },
        demo,
      );
      return created;
    },
    onSuccess: () => toast.success('Offer created.'),
    onError: () => toast.error('Failed to create offer.'),
  });

  const generateSummary = useMutation({
    mutationFn: async (offerId: string) => {
      return fetchGraphQL<{ generateProposalSummary: string }>(
        `mutation Summary($offerId: ID!) { generateProposalSummary(offerId: $offerId) }`,
        { offerId },
        demo,
      );
    },
    onSuccess: (data) => toast.message(data.generateProposalSummary),
    onError: () => toast.error('Unable to generate summary.'),
  });

  const onSubmit = form.handleSubmit((values) => createOffer.mutate(values));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h2 className="font-display text-2xl">Offer Builder</h2>
        <p className="text-sm text-subtext">Craft a pricing package and generate a proposal summary.</p>
      </div>
      <div className="flex gap-2">
        {['Listing', 'Line items', 'Preview'].map((label, index) => (
          <Badge key={label} variant={index <= step ? 'accent' : 'default'}>
            {label}
          </Badge>
        ))}
      </div>
      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="p-6">
          {form.formState.errors.listingId && (
            <div className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger">
              Please select a listing before sending the offer.
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {step === 0 && (
                <div className="space-y-4">
                  <Label htmlFor="listing">Select listing</Label>
                  <select
                    id="listing"
                    className="h-11 w-full rounded-xl border border-border bg-panel/60 px-4 text-sm text-text"
                    {...form.register('listingId')}
                  >
                    <option value="">Select a listing</option>
                    {(listings || []).map((listing) => (
                      <option key={listing.id} value={listing.id}>
                        {listing.title}
                      </option>
                    ))}
                  </select>
                  {form.formState.errors.listingId && (
                    <p className="text-xs text-danger">Please select a listing.</p>
                  )}
                </div>
              )}
              {step === 1 && (
                <div className="space-y-4">
                  {lineItems.map((_, index) => (
                    <div key={index} className="rounded-xl border border-border bg-panel/50 p-4">
                      <Label>Title</Label>
                      <Input {...form.register(`lineItems.${index}.title` as const)} />
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <Label>Quantity</Label>
                          <Input type="number" {...form.register(`lineItems.${index}.quantity` as const)} />
                        </div>
                        <div>
                          <Label>Unit price</Label>
                          <Input type="number" {...form.register(`lineItems.${index}.unitPrice` as const)} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Proposal preview</h3>
                  <p className="text-sm text-subtext">Includes campaign objectives, deliverables, and ROI notes.</p>
                  <div className="rounded-xl border border-border bg-panel/50 p-4 text-sm text-subtext">
                    We will feature your brand across premium placements, driving awareness and measurable
                    conversions.
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center justify-between">
            <Button type="button" variant="ghost" onClick={() => setStep((prev) => Math.max(0, prev - 1))}>
              Back
            </Button>
            {step < 2 ? (
              <Button type="button" onClick={() => setStep((prev) => Math.min(2, prev + 1))}>
                Next
              </Button>
            ) : (
              <Button type="submit" disabled={createOffer.isPending}>
                Send Offer
              </Button>
            )}
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-6">
            <p className="text-xs text-subtext">Live pricing</p>
            <p className="mt-2 text-2xl font-semibold">${total.toLocaleString()}</p>
            <div className="mt-4 space-y-2 text-xs text-subtext">
              {lineItems.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.title}</span>
                  <span>${(item.unitPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <p className="text-xs text-subtext">Proposal summary</p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full"
              onClick={() => {
                const lastOfferId = createOffer.data?.createOffer?.id;
                if (lastOfferId) {
                  generateSummary.mutate(lastOfferId);
                } else {
                  toast.message('Send offer first to generate summary.');
                }
              }}
            >
              Generate proposal summary
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
};

export default OfferBuilderPage;
