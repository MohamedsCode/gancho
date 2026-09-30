import { db } from "@/lib/db";
import { AdminForm } from "../../components/AdminForm";
import PageHeader from "../../components/PageHeader";
import { updateSocial } from "../../actions";

export default async function SocialPage() {
  const item = await db.siteSettings.findUniqueOrThrow({ where: { id: "main" } });
  return <div className="admin-page"><PageHeader title="Social links" description="Only Instagram is configured. Optional contact fields remain hidden until populated." /><section className="admin-card"><AdminForm action={updateSocial}><div className="field-grid"><div className="field full"><label>Instagram URL</label><input name="instagramUrl" defaultValue={item.instagramUrl || ""} /></div><div className="field"><label>Instagram username</label><input name="instagramUsername" defaultValue={item.instagramUsername || ""} /></div><div className="field"><label>Instagram card image URL</label><input name="instagramImageUrl" defaultValue={item.instagramImageUrl || ""} /></div><label className="check-field"><input type="checkbox" name="instagramEnabled" defaultChecked={item.instagramEnabled} /> Show Instagram</label><div className="field"><label>Phone</label><input name="phone" defaultValue={item.phone || ""} /></div><div className="field"><label>WhatsApp</label><input name="whatsapp" defaultValue={item.whatsapp || ""} /></div><div className="field"><label>Email</label><input type="email" name="email" defaultValue={item.email || ""} /></div></div></AdminForm></section></div>;
}
