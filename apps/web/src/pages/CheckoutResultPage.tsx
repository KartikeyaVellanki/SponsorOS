import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const CheckoutResultPage = () => {
  const { status } = useParams();
  const success = status === 'success';

  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="rounded-2xl border border-border bg-panel/60 p-10">
        <h2 className="text-2xl font-semibold">{success ? 'Payment confirmed' : 'Payment cancelled'}</h2>
        <p className="mt-2 text-sm text-subtext">
          {success
            ? 'Your deposit has been received. The seller will confirm next steps.'
            : 'No charge was made. You can resume checkout anytime.'}
        </p>
        <Button className="mt-6" asChild>
          <a href="/dashboard">Return to dashboard</a>
        </Button>
      </div>
    </div>
  );
};

export default CheckoutResultPage;
