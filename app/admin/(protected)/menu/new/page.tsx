import Link from "next/link";
import { db } from "@/lib/db";
import MenuItemForm from "../../../components/MenuItemForm";
import PageHeader from "../../../components/PageHeader";

export default async function NewMenuItemPage() {
  const categories = await db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } });
  return <div className="admin-page"><PageHeader title="Add menu item" action={<Link className="admin-button secondary" href="/admin/menu">Back to menu</Link>} /><section className="admin-card">{categories.length ? <MenuItemForm categories={categories} /> : <div className="empty-state">Create a category before adding a menu item.</div>}</section></div>;
}
