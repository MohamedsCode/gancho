import "./admin.css";

export const metadata = { title: "Gancho Admin", robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
