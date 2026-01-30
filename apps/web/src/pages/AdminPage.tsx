import { useMutation } from '@tanstack/react-query';
import { fetchGraphQL } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDemoMode } from '@/hooks/useDemoMode';
import { toast } from 'sonner';

const AdminPage = () => {
  const demo = useDemoMode();
  const syncMutation = useMutation({
    mutationFn: async () =>
      fetchGraphQL<{ syncSanityNow: { success: boolean; count: number } }>(
        `mutation SyncSanity { syncSanityNow { success count message } }`,
        {},
        demo,
      ),
    onSuccess: (data) => toast.success(`Synced ${data.syncSanityNow.count} listings.`),
    onError: () => toast.error('Sync failed'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Admin</h2>
        <p className="text-sm text-subtext">Sync Sanity, monitor integrations, and review logs.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Sanity sync</h3>
              <p className="text-sm text-subtext">Latest sync: just now (demo).</p>
            </div>
            <Button onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending}>
              Sync now
            </Button>
          </div>
          <div className="mt-4 space-y-2 text-xs text-subtext">
            <p>Job status: {syncMutation.isPending ? 'Running' : 'Idle'}</p>
            <p>Last payload: listings + assets</p>
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold">Integration health</h3>
          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span>Auth0</span>
              <Badge variant="success">Connected</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Stripe</span>
              <Badge variant="warning">Sandbox</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>OpenAI</span>
              <Badge>Fallback</Badge>
            </div>
          </div>
        </Card>
      </div>
      <Card className="p-6">
        <h3 className="text-lg font-semibold">Logs</h3>
        <div className="mt-4 space-y-2 text-xs text-subtext">
          <div>[12:04] Sanity sync completed (8 records)</div>
          <div>[11:55] Pinecone vectors upserted</div>
          <div>[11:40] Stripe webhook received</div>
        </div>
      </Card>
    </div>
  );
};

export default AdminPage;
