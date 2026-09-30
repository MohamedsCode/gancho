import { db } from "@/lib/db";
import { AdminForm } from "../../components/AdminForm";
import PageHeader from "../../components/PageHeader";
import { updateAbout } from "../../actions";

export default async function AboutPage() {
  const about = await db.aboutContent.findUniqueOrThrow({ where: { id: "main" } });
  return <div className="admin-page"><PageHeader title="About" description="The seeded body remains a placeholder until approved copy is provided." /><section className="admin-card"><AdminForm action={updateAbout}><div className="field-grid"><div className="field"><label>Eyebrow</label><input name="eyebrow" defaultValue={about.eyebrow || ""} /></div><div className="field"><label>Heading</label><input name="heading" defaultValue={about.heading} required /></div><div className="field full"><label>Body</label><textarea name="body" defaultValue={about.body} required /></div><div className="field"><label>Image URL</label><input name="imageUrl" defaultValue={about.imageUrl || ""} /></div><div className="field"><label>Image alt text</label><input name="imageAlt" defaultValue={about.imageAlt || ""} /></div><label className="check-field"><input type="checkbox" name="isVisible" defaultChecked={about.isVisible} /> Show this section</label></div></AdminForm></section></div>;
}
