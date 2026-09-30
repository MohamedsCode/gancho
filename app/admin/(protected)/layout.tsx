import { requireAdmin } from "@/lib/auth";
import AdminSidebar from "../components/AdminSidebar";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <div className="admin-body"><div className="admin-shell"><AdminSidebar username={user.username} /><main className="admin-main">{children}</main></div></div>;
}
