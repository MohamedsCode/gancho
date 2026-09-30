import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "../components/LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string; password?: string }> }) {
  if (await getSession()) redirect("/admin");
  const params = await searchParams;
  return <main className="login-shell"><section className="login-card"><Image className="login-logo" src="/icon.png" alt="Gancho Cafe" width={164} height={164} priority /><h1>Admin</h1><p>Manage Gancho Cafe website content.</p>{params.password === "changed" && <p className="notice">Password updated. Sign in again.</p>}<LoginForm returnTo={params.returnTo} /></section></main>;
}
