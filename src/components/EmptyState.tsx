import Link from "next/link";

export function EmptyState() {
  return (
    <div className="hero bg-base-100 rounded-box shadow-inner py-16">
      <div className="hero-content text-center">
        <div className="max-w-md">
          <h2 className="text-2xl font-bold mb-2">No concerts yet</h2>
          <p className="text-base-content/70 mb-6">
            No concerts logged yet. Add your first concert to start seeing your
            dashboard.
          </p>
          <Link href="/add" className="btn btn-primary">
            Add your first concert
          </Link>
        </div>
      </div>
    </div>
  );
}
