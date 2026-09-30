export default function AdminLoading() {
  return <div className="admin-page" aria-label="Loading admin content"><div className="admin-header"><div><span className="admin-kicker">Gancho CMS</span><h1>Loading…</h1></div></div><div className="admin-grid three">{Array.from({ length: 6 }, (_, index) => <div className="admin-card admin-skeleton" key={index} />)}</div></div>;
}
