import { useEffect, useMemo, useState } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, LayoutDashboard, Store, MessageSquare, PlusCircle, RefreshCcw } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTheme } from '@/hooks/useTheme';
import { useDemoMode } from '@/hooks/useDemoMode';
import { fetchGraphQL } from '@/lib/api';
import { toast } from 'sonner';

export const CommandMenu = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const demo = useDemoMode();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
      if (event.key === '/' && !open) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const items = useMemo(
    () => [
      { label: 'Go to Marketplace', icon: Store, action: () => navigate('/marketplace') },
      { label: 'Go to Dashboard', icon: LayoutDashboard, action: () => navigate('/dashboard') },
      { label: 'Go to Messages', icon: MessageSquare, action: () => navigate('/messages') },
      { label: 'Create Offer', icon: PlusCircle, action: () => navigate('/offer-builder') },
      {
        label: 'Sync Sanity (admin)',
        icon: RefreshCcw,
        action: async () => {
          try {
            const res = await fetchGraphQL<{ syncSanityNow: { count: number } }>(
              `mutation SyncSanity { syncSanityNow { success count message } }`,
              {},
              demo,
            );
            toast.success(`Sanity sync complete (${res.syncSanityNow.count} listings).`);
          } catch (error) {
            // Friendly fallback: if not authorized or not configured, route to Admin for context.
            toast.error('Sanity sync unavailable. Open Admin for details.');
            navigate('/admin');
          }
        },
      },
      {
        label: theme === 'dark' ? 'Toggle Light Theme' : 'Toggle Dark Theme',
        icon: theme === 'dark' ? Sun : Moon,
        action: toggleTheme,
      },
    ],
    [navigate, theme, toggleTheme, demo],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg p-0">
        <Command className="rounded-2xl bg-panel/95 text-text">
          <div className="border-b border-border px-4 py-3 text-xs text-subtext">
            Type a command or search. Press Esc to close.
          </div>
          <Command.Input className="w-full bg-transparent px-4 py-4 text-base outline-none" placeholder="Search actions..." />
          <Command.List className="max-h-[360px] overflow-y-auto px-2 pb-3">
            <Command.Empty className="px-4 py-6 text-sm text-subtext">No results found.</Command.Empty>
            {items.map((item) => (
              <Command.Item
                key={item.label}
                onSelect={() => {
                  item.action();
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm text-subtext aria-selected:bg-accent/10 aria-selected:text-text"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
};
