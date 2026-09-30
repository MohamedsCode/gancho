import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import MenuItemForm from "../../../components/MenuItemForm";
import PageHeader from "../../../components/PageHeader";

export default async function EditMenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [categories, item] = await Promise.all([db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } }), db.menuItem.findUnique({ where: { id } })]);
  if (!item) notFound();
  return <div className="admin-page"><PageHeader title={item.name} description="Edit the exact product details shown on the public menu." action={<Link className="admin-button secondary" href="/admin/menu">Back to menu</Link>} /><section className="admin-card"><MenuItemForm categories={categories} item={item} /></section></div>;
}
