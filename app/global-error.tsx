"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en-AE"><body style={{ margin: 0, background: "#f5ddb4", color: "#650925", fontFamily: "system-ui, sans-serif" }}><main style={{ minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", padding: 24 }}><h1 style={{ fontSize: 48, margin: 0 }}>Website unavailable</h1><p>The website could not be loaded.</p><button onClick={reset} style={{ margin: "16px auto", border: 0, borderRadius: 999, padding: "12px 20px", color: "white", background: "#650925", cursor: "pointer" }}>Try again</button></main></body></html>;
}
