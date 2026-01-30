import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useMutation } from '@tanstack/react-query';
import { fetchGraphQL } from '@/lib/api';
import { useDemoMode } from '@/hooks/useDemoMode';
import { toast } from 'sonner';

const schema = z.object({
  name: z.string().min(2),
  goals: z.string().min(2),
  audience: z.string().min(2),
  budget: z.coerce.number().min(1000),
  geo: z.string().min(2),
  categories: z.string().min(2),
});

type FormValues = z.infer<typeof schema>;

const steps = ['Goals', 'Audience', 'Budget', 'Review'] as const;

const OnboardingPage = () => {
  const [step, setStep] = useState(0);
  const demo = useDemoMode();
  const navigate = useNavigate();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: 'Q2 Brand Lift Sprint',
      goals: 'Awareness, Trial, Retail lift',
      audience: 'Urban wellness-focused millennials',
      budget: 80000,
      geo: 'United States, Canada',
      categories: 'Wellness, Technology, Fitness',
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      return fetchGraphQL<{ upsertCampaignBrief: { id: string; name: string } }>(
        `mutation UpsertBrief($input: CampaignBriefInput!) {
          upsertCampaignBrief(input: $input) { id name }
        }`,
        {
          input: {
            name: values.name,
            goals: values.goals.split(',').map((s) => s.trim()),
            audience: values.audience,
            budget: values.budget,
            geo: values.geo.split(',').map((s) => s.trim()),
            categories: values.categories.split(',').map((s) => s.trim()),
            organizationId: 'demo-org',
          },
        },
        demo,
      );
    },
    onSuccess: (data) => {
      const id = data.upsertCampaignBrief?.id;
      if (id) {
        localStorage.setItem('sponsoros-campaign-id', id);
      }
      toast.success('Campaign brief saved. Loading recommendations...');
      // Route the user into the recommendation surface immediately.
      // (The Marketplace page will automatically fetch recommendations when campaignId is present.)
      if (id) {
        navigate('/marketplace');
      }
    },
    onError: () => toast.error('Could not save brief. Check API.'),
  });

  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h2 className="font-display text-2xl">Campaign Brief Wizard</h2>
        <p className="text-sm text-subtext">Define your goals to unlock tailored recommendations.</p>
      </div>
      <div className="mb-6 flex gap-2">
        {steps.map((label, index) => (
          <Badge key={label} variant={index <= step ? 'accent' : 'default'}>
            {label}
          </Badge>
        ))}
      </div>
      <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-card/60 p-8">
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
                <Label htmlFor="name">Campaign name</Label>
                <Input id="name" {...form.register('name')} />
                <Label htmlFor="goals">Goals</Label>
                <Input id="goals" {...form.register('goals')} />
              </div>
            )}
            {step === 1 && (
              <div className="space-y-4">
                <Label htmlFor="audience">Audience focus</Label>
                <Input id="audience" {...form.register('audience')} />
                <Label htmlFor="categories">Categories</Label>
                <Input id="categories" {...form.register('categories')} />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <Label htmlFor="budget">Budget</Label>
                <Input id="budget" type="number" {...form.register('budget', { valueAsNumber: true })} />
                <Label htmlFor="geo">Target geos</Label>
                <Input id="geo" {...form.register('geo')} />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-2 text-sm text-subtext">
                <p>Campaign: {form.getValues('name')}</p>
                <p>Goals: {form.getValues('goals')}</p>
                <p>Audience: {form.getValues('audience')}</p>
                <p>Budget: ${form.getValues('budget').toLocaleString()}</p>
                <p>Geo: {form.getValues('geo')}</p>
                <p>Categories: {form.getValues('categories')}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            disabled={step === 0}
          >
            Back
          </Button>
          {step < steps.length - 1 ? (
            <Button type="button" onClick={() => setStep((prev) => Math.min(steps.length - 1, prev + 1))}>
              Next
            </Button>
          ) : (
            <Button type="submit" disabled={mutation.isPending}>
              Save & Continue
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default OnboardingPage;
