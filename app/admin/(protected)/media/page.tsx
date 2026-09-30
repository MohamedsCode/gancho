import Image from "next/image";
import { db } from "@/lib/db";
import { ConfirmButton } from "../../components/AdminForm";
import MediaUploader from "../../components/MediaUploader";
import PageHeader from "../../components/PageHeader";
import { deleteMedia } from "../../actions";

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [assets, params] = await Promise.all([db.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }), searchParams]);
  return <div className="admin-page"><PageHeader title="Media" description="Upload approved assets, then copy their URL into a content or menu image field." />{params.error === "in-use" && <p className="notice" style={{ color: "var(--admin-red)" }}>That image is currently used on the website. Replace it in the relevant editor before deleting it.</p>}<section className="admin-card"><MediaUploader /></section><section className="admin-card"><h2>Library</h2>{assets.length ? <div className="media-grid">{assets.map((asset) => <article className="media-card" key={asset.id}><Image src={asset.url} alt={asset.altText || ""} width={300} height={300} /><small title={asset.filename}>{asset.filename}</small><input aria-label="Image URL" readOnly value={asset.url} onFocus={(event) => event.currentTarget.select()} style={{ width: "100%", margin: "7px 0", fontSize: 12 }} /><form action={deleteMedia}><input type="hidden" name="id" value={asset.id} /><ConfirmButton message={`Delete ${asset.filename}?`} /></form></article>)}</div> : <div className="empty-state">No uploaded media yet.</div>}</section></div>;
}
