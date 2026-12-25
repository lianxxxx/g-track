const block = "rounded-item bg-brand-800/60";

/** Placeholder in the shape of a dashboard page, inside the layout, so the sidebar stays put. */
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse motion-reduce:animate-none">
      <div className="border-b border-glass-border pb-8">
        <div className={`h-9 w-56 max-w-full ${block}`} />
        <div className={`mt-3 h-4 w-72 max-w-full ${block}`} />
      </div>
      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item}>
            <div className={`h-5 w-5 ${block}`} />
            <div className={`mt-4 h-4 w-36 ${block}`} />
            <div className={`mt-3 h-3 w-28 ${block}`} />
          </div>
        ))}
      </div>
      <div className="mt-10 h-56 rounded-card border border-glass-border" />
    </div>
  );
}
