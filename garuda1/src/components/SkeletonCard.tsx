const SkeletonCard = () => (
  <div className="glass-card p-5 space-y-3">
    <div className="h-5 w-3/4 animate-shimmer rounded" />
    <div className="h-4 w-1/2 animate-shimmer rounded" />
    <div className="h-4 w-full animate-shimmer rounded" />
    <div className="flex gap-2 pt-2">
      <div className="h-6 w-16 animate-shimmer rounded-full" />
      <div className="h-6 w-20 animate-shimmer rounded-full" />
    </div>
  </div>
);

export default SkeletonCard;
