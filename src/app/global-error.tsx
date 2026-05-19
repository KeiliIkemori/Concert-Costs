"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          padding: "1.5rem",
          background: "#f3f4f6",
        }}
      >
        <div
          style={{
            maxWidth: "28rem",
            background: "#fff",
            borderRadius: "0.75rem",
            padding: "1.5rem",
            boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
          }}
        >
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            Concert Cost Tracker crashed
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#4b5563", marginBottom: "1rem" }}>
            Stop the dev server, delete the <code>.next</code> folder, then run{" "}
            <code>npm run dev:clean</code>.
          </p>
          {error.message && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#b91c1c",
                wordBreak: "break-word",
                marginBottom: "1rem",
              }}
            >
              {error.message}
            </p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: "0.5rem 1rem",
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              borderRadius: "0.375rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
