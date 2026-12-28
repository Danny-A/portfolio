export default function PageSkeleton() {
  return (
    <div className="mx-auto max-w-xl px-4" aria-busy="true">
      <div className="h-96 animate-pulse rounded-md bg-white shadow-elevation-high" />
    </div>
  );
}
