import { useEffect, useRef } from 'react';
import Talk from 'talkjs';
import { MockInbox } from '@/components/messages/MockInbox';

const MessagesPage = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const talkJsAppId = import.meta.env.VITE_TALKJS_APP_ID;

  useEffect(() => {
    if (!talkJsAppId || !containerRef.current) {
      return;
    }
    Talk.ready.then(() => {
      const me = new Talk.User({
        id: 'brand-demo',
        name: 'Avery Brand',
        email: 'brand@sponsoros.dev',
        photoUrl: 'https://i.pravatar.cc/300?img=32',
        role: 'brand',
      });
      const seller = new Talk.User({
        id: 'seller-demo',
        name: 'Jordan Seller',
        email: 'seller@sponsoros.dev',
        photoUrl: 'https://i.pravatar.cc/300?img=12',
        role: 'seller',
      });
      const session = new Talk.Session({
        appId: talkJsAppId,
        me,
      });
      const conversation = session.getOrCreateConversation('demo-convo');
      conversation.setParticipant(me);
      conversation.setParticipant(seller);
      const inbox = session.createInbox({ selected: conversation });
      inbox.mount(containerRef.current!);
      return () => session.destroy();
    });
  }, [talkJsAppId]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Messages</h2>
        <p className="text-sm text-subtext">Chat with sellers and keep negotiations moving.</p>
      </div>
      {!talkJsAppId ? (
        <MockInbox />
      ) : (
        <div ref={containerRef} className="h-[520px] overflow-hidden rounded-2xl border border-border" />
      )}
    </div>
  );
};

export default MessagesPage;
