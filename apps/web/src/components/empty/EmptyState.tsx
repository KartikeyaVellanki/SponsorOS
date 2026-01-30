import { Button } from '@/components/ui/button';

export const EmptyState = ({ title, description, action }: { title: string; description: string; action?: { label: string; onClick: () => void } }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-panel/40 p-10 text-center">
    <h3 className="text-lg font-semibold text-text">{title}</h3>
    <p className="mt-2 max-w-md text-sm text-subtext">{description}</p>
    {action ? (
      <Button className="mt-4" onClick={action.onClick}>
        {action.label}
      </Button>
    ) : null}
  </div>
);
