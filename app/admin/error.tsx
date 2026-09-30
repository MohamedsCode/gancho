"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="login-shell"><section className="login-card"><h1>Couldn’t load</h1><p>The admin page could not be loaded.</p><button className="admin-button" onClick={reset}>Try again</button></section></main>;
}
