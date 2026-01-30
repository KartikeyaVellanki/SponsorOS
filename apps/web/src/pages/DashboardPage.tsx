import { useMemo } from 'react';
import CountUp from 'react-countup';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ROILineChart } from '@/components/charts/ROILineChart';
import { ROIBreakdownChart } from '@/components/charts/ROIBreakdownChart';
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Flame, Mail, DollarSign, Sparkles } from 'lucide-react';
import { useDemoMode } from '@/hooks/useDemoMode';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchGraphQL } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { loadStripe } from '@stripe/stripe-js';
import { useNavigate } from 'react-router-dom';

type DealPreview = { id: string; status: string; offer: { id: string; total: number } };

const pipelineData = [
  { id: 'deal-1', name: 'PulsePod Partnership', stage: 'Negotiation', value: 32000, owner: 'Avery' },
  { id: 'deal-2', name: 'NeonAtlas Series', stage: 'Prospecting', value: 18000, owner: 'Avery' },
  { id: 'deal-3', name: 'Glacier Drift Doc', stage: 'Active', value: 40000, owner: 'Avery' },
];

const columns: ColumnDef<(typeof pipelineData)[0]>[] = [
  { accessorKey: 'name', header: 'Deal', cell: ({ row }) => <span className="font-semibold">{row.original.name}</span> },
  { accessorKey: 'stage', header: 'Stage', cell: ({ row }) => <Badge variant="accent">{row.original.stage}</Badge> },
  { accessorKey: 'value', header: 'Value', cell: ({ row }) => `$${row.original.value.toLocaleString()}` },
  { accessorKey: 'owner', header: 'Owner' },
];

const DashboardPage = () => {
  const demo = useDemoMode();
  const navigate = useNavigate();
  const { data: deals } = useQuery({
    queryKey: ['deals', demo.enabled, demo.role],
    queryFn: async () => {
      const result = await fetchGraphQL<{ deals: DealPreview[] }>(
        `query Deals { deals { id status offer { id total } } }`,
        {},
        demo,
      );
      return result.deals;
    },
  });

  const checkout = useMutation({
    mutationFn: async (dealId: string) =>
      fetchGraphQL<{ createCheckoutSession: { stripeSessionId: string } }>(
        `mutation Checkout($dealId: ID!) { createCheckoutSession(dealId: $dealId) { stripeSessionId } }`,
        { dealId },
        demo,
      ),
    onSuccess: async (data) => {
      const sessionId = data.createCheckoutSession?.stripeSessionId;
      const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

      // Demo-friendly: allow the founder demo to complete without Stripe keys.
      if (!sessionId || sessionId.startsWith('demo_session_') || !publishableKey) {
        toast.success('Deposit recorded (demo).');
        navigate('/checkout/success');
        return;
      }

      const stripe = await loadStripe(publishableKey);
      if (!stripe) {
        toast.error('Stripe failed to load.');
        return;
      }
      await stripe.redirectToCheckout({ sessionId });
    },
    onError: () => toast.error('Unable to create checkout session.'),
  });
  const table = useReactTable({ data: pipelineData, columns, getCoreRowModel: getCoreRowModel() });

  const kanban = useMemo(
    () =>
      ['Prospecting', 'Negotiation', 'Active'].map((stage) => ({
        stage,
        items: pipelineData.filter((deal) => deal.stage === stage),
      })),
    [],
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl">Dashboard</h2>
        <p className="text-sm text-subtext">Live pipeline, ROI confidence, and activity signals.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-subtext">ROI prediction</p>
              <p className="text-2xl font-semibold">
                <CountUp end={2.4} decimals={1} duration={1.6} />x
              </p>
            </div>
            <Badge variant="accent">Confidence 82%</Badge>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <ROILineChart />
            <div className="rounded-2xl border border-border bg-panel/50 p-4">
              <p className="mb-2 text-xs text-subtext">ROI factor breakdown</p>
              <ROIBreakdownChart />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <p className="text-xs text-subtext">Pipeline value</p>
          <p className="mt-3 text-3xl font-semibold">
            $<CountUp end={96000} duration={1.4} />
          </p>
          <p className="mt-3 text-sm text-subtext">3 active deals, avg close 12 days</p>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-subtext">Projected CPM</span>
              <span>$18.2</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-subtext">Impressions</span>
              <span>4.2M</span>
            </div>
          </div>
          <Button
            className="mt-6 w-full"
            variant="outline"
            onClick={() => {
              const dealId = deals?.[0]?.id;
              if (!dealId) return toast.message('No deals available.');
              checkout.mutate(dealId);
            }}
          >
            Pay deposit
          </Button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Deal pipeline</h3>
            <Tabs defaultValue="kanban">
              <TabsList>
                <TabsTrigger value="kanban">Kanban</TabsTrigger>
                <TabsTrigger value="table">Table</TabsTrigger>
              </TabsList>
              <TabsContent value="kanban">
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {kanban.map((column) => (
                    <div key={column.stage} className="rounded-2xl border border-border bg-panel/40 p-4">
                      <div className="mb-3 text-xs text-subtext">{column.stage}</div>
                      <div className="space-y-3">
                        {column.items.map((deal) => (
                          <div key={deal.id} className="rounded-xl border border-border bg-card/70 p-3">
                            <p className="text-sm font-semibold">{deal.name}</p>
                            <p className="text-xs text-subtext">${deal.value.toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="table">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead key={header.id}>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
            </Tabs>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Activity timeline</h3>
            <div className="flex gap-2">
              <Badge variant="default">All</Badge>
              <Badge variant="accent">Offers</Badge>
              <Badge variant="default">Payments</Badge>
            </div>
          </div>
          <div className="mt-4 space-y-4 text-sm text-subtext">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-accent" />
              Offer sent to PulsePod
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-accent" />
              Seller replied to creative brief
            </div>
            <div className="flex items-center gap-3">
              <Flame className="h-4 w-4 text-warning" />
              ROI confidence updated to 82%
            </div>
            <div className="flex items-center gap-3">
              <DollarSign className="h-4 w-4 text-success" />
              Deposit received
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
