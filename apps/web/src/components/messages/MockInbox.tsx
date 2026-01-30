import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Thread = {
  id: string;
  title: string;
  subtitle: string;
  unread?: boolean;
};

type Message = {
  id: string;
  from: 'brand' | 'seller';
  text: string;
  time: string;
};

export const MockInbox = () => {
  const threads: Thread[] = useMemo(
    () => [
      {
        id: 't1',
        title: 'PulsePod Partnership',
        subtitle: 'Seller: pricing + slots for March',
        unread: true,
      },
      { id: 't2', title: 'NeonAtlas Series', subtitle: 'Seller: audience breakdown request' },
      { id: 't3', title: 'Glacier Drift Doc', subtitle: 'Seller: contract ready to review' },
    ],
    [],
  );

  const [activeThreadId, setActiveThreadId] = useState(threads[0]?.id ?? 't1');
  const [draft, setDraft] = useState('');

  const messages: Message[] = useMemo(
    () => [
      {
        id: 'm1',
        from: 'brand',
        text: 'Hey Jordan — we love the audience fit. Can we align on a Q2 package with 2 integrated spots?',
        time: '11:04',
      },
      {
        id: 'm2',
        from: 'seller',
        text: 'Absolutely. We can do 1 hero placement + 2 integrations. Want a proposal summary for your CFO?',
        time: '11:07',
      },
      {
        id: 'm3',
        from: 'brand',
        text: 'Yes — also can you share past CPM range and typical conversion lift?',
        time: '11:09',
      },
    ],
    [],
  );

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between border-b border-border bg-panel/60 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-text">Demo inbox</p>
          <p className="text-xs text-subtext">
            TalkJS is not configured. Add <span className="font-semibold">TALKJS_APP_ID</span> in{' '}
            <span className="font-semibold">infra/.env</span> to enable the live inbox.
          </p>
        </div>
        <Badge variant="warning">Offline</Badge>
      </div>
      <div className="grid h-[520px] grid-cols-[280px_1fr]">
        <div className="border-r border-border bg-panel/40 p-3">
          <div className="space-y-2">
            {threads.map((thread) => {
              const active = thread.id === activeThreadId;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveThreadId(thread.id)}
                  className={cn(
                    'w-full rounded-xl border border-transparent px-3 py-3 text-left transition hover:bg-white/5',
                    active && 'border-border bg-card/60',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-text">{thread.title}</p>
                    {thread.unread ? <span className="h-2 w-2 rounded-full bg-accent" /> : null}
                  </div>
                  <p className="mt-1 text-xs text-subtext">{thread.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex-1 space-y-3 overflow-auto p-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'max-w-[85%] rounded-2xl border border-border bg-card/50 px-4 py-3 text-sm text-subtext',
                  message.from === 'brand' && 'ml-auto border-accent/30 bg-accent/10 text-text',
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-subtext">
                    {message.from === 'brand' ? 'You' : 'Jordan (Seller)'}
                  </span>
                  <span className="text-[11px] text-subtext">{message.time}</span>
                </div>
                <p className="mt-2 leading-relaxed">{message.text}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-border bg-panel/60 p-4">
            <div className="flex gap-3">
              <Input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Type a message (demo)"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setDraft('')}
                disabled={!draft.trim()}
              >
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
