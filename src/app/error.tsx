"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-base-200">
      <div className="card bg-base-100 shadow-xl max-w-md w-full">
        <div className="card-body gap-4">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="text-sm text-base-content/70">
            The page hit an error. Try refreshing. If it keeps happening, stop
            the server, delete the <code className="text-xs">.next</code> folder,
            and run <code className="text-xs">npm run dev:clean</code>.
          </p>
          {error.message && (
            <p className="text-xs text-error break-words">{error.message}</p>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={() => reset()}>
              Try again
            </button>
            <a href="/login" className="btn btn-ghost">
              Go to login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
