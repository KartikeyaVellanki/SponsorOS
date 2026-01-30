export const ListingCardSkeleton = () => {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <div className="h-4 w-2/3 animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
      <div className="mt-3 h-3 w-1/3 animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
      <div className="mt-6 space-y-2">
        <div className="h-3 w-full animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
        <div className="h-3 w-4/5 animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
      </div>
      <div className="mt-6 flex gap-2">
        <div className="h-6 w-20 animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
        <div className="h-6 w-20 animate-shimmer rounded-full bg-gradient-to-r from-muted via-white/10 to-muted" />
      </div>
      <div className="mt-6 h-10 w-full animate-shimmer rounded-xl bg-gradient-to-r from-muted via-white/10 to-muted" />
    </div>
  );
};
