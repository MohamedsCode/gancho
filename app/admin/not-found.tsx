import Link from "next/link";

export default function AdminNotFound() {
  return <main className="login-shell"><section className="login-card"><h1>Not found</h1><p>This admin page or record does not exist.</p><Link className="admin-button" href="/admin">Back to dashboard</Link></section></main>;
}
