import { db } from "@/lib/db";
import { AdminForm } from "../../components/AdminForm";
import PageHeader from "../../components/PageHeader";
import { updateBeanz } from "../../actions";

export default async function BeanzPage() {
  const item = await db.siteSettings.findUniqueOrThrow({ where: { id: "main" } });
  return <div className="admin-page"><PageHeader title="Beanz" description="Manage the existing Beanz profile link and its public card." /><section className="admin-card"><AdminForm action={updateBeanz}><div className="field-grid"><div className="field full"><label>Beanz URL</label><input name="beanzUrl" defaultValue={item.beanzUrl || ""} /></div><div className="field"><label>Title</label><input name="beanzTitle" defaultValue={item.beanzTitle || ""} /></div><div className="field"><label>Button text</label><input name="beanzCta" defaultValue={item.beanzCta || ""} /></div><div className="field full"><label>Description</label><textarea name="beanzDescription" defaultValue={item.beanzDescription || ""} /></div><label className="check-field"><input type="checkbox" name="beanzEnabled" defaultChecked={item.beanzEnabled} /> Show Beanz card and links</label></div></AdminForm></section></div>;
}
