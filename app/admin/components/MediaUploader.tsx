"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function MediaUploader() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function selectFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { setStatus("Use a supported image smaller than 5 MB."); return; }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setStatus("");
    if (inputRef.current) {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      inputRef.current.files = transfer.files;
    }
  }
  function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const request = new XMLHttpRequest();
    setUploading(true); setProgress(0); setStatus("");
    request.upload.onprogress = (progressEvent) => { if (progressEvent.lengthComputable) setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100)); };
    request.onload = () => {
      setUploading(false);
      const response = JSON.parse(request.responseText || "{}");
      if (request.status >= 200 && request.status < 300) { setStatus("Image uploaded."); form.reset(); if (preview) URL.revokeObjectURL(preview); setPreview(""); router.refresh(); }
      else setStatus(response.error || "Upload failed.");
    };
    request.onerror = () => { setUploading(false); setStatus("Upload failed. Check your connection."); };
    request.open("POST", "/api/admin/media");
    request.send(data);
  }
  return <form className="upload-drop" onSubmit={upload} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files[0]); }}><div className="field"><label htmlFor="media-file">Drop an image here or choose a file</label><input ref={inputRef} id="media-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required onChange={(event) => selectFile(event.target.files?.[0])} /></div>{preview && <img className="upload-preview" src={preview} alt="Selected upload preview" />}<div className="field" style={{ marginTop: 12 }}><label htmlFor="media-alt">Alt text</label><input id="media-alt" name="altText" maxLength={300} /></div><button className="admin-button" style={{ marginTop: 16 }} type="submit" disabled={uploading}>{uploading ? `Uploading ${progress}%` : "Upload image"}</button>{uploading && <div className="upload-progress" aria-label={`Upload ${progress}% complete`}><span style={{ width: `${progress}%` }} /></div>}{status && <p className={status.includes("uploaded") ? "form-message" : "form-message error"} role="status">{status}</p>}<small>JPEG, PNG, WebP, or AVIF. Maximum 5 MB. Uploads are optimized to WebP.</small></form>;
}
