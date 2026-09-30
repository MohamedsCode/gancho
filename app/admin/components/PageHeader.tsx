export default function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <header className="admin-header"><div><span className="admin-kicker">Gancho CMS</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</header>;
}
