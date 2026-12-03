"use client";

import { upload } from "@vercel/blob/client";
import { ChevronLeft, ChevronRight, Film, ImagePlus, RefreshCw, Trash2, UploadCloud, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type ShowcaseAsset = {
  id: string;
  type: "image" | "video";
  url: string;
  altText: string;
  sortOrder: number;
  approved: boolean;
};

type Props = {
  creatorId: string;
  assets: ShowcaseAsset[];
  uploadMode: "vercel" | "s3" | "local" | null;
};

const accepted = "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime";
const maxItems = 10;

function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "").slice(-90) || "instagram-content";
}

export function ContentShowcase({ creatorId, assets, uploadMode }: Props) {
  const router = useRouter();
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const [selected, setSelected] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const previews = useMemo(() => selected.map((file) => ({ file, url: URL.createObjectURL(file), video: file.type.startsWith("video/") })), [selected]);

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews]);

  async function api(body: Record<string, string>) {
    const response = await fetch("/api/content-showcase", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The showcase could not be updated.");
  }

  async function uploadFile(file: File, replaceId?: string) {
    if (uploadMode === "vercel") {
      const pathname = `public/showcase/${creatorId}/${crypto.randomUUID()}-${safeName(file.name)}`;
      const blob = await upload(pathname, file, { access: "private", handleUploadUrl: "/api/content-showcase/blob", multipart: file.size > 4 * 1024 * 1024 });
      await api({ action: "register", pathname: blob.pathname, contentType: file.type, ...(replaceId ? { assetId: replaceId } : {}) });
      return;
    }
    const form = new FormData();
    form.set("file", file);
    if (replaceId) form.set("replaceId", replaceId);
    const response = await fetch("/api/content-showcase", { method: "POST", body: form });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The upload could not be saved.");
  }

  function validateFiles(files: File[], replacing = false) {
    const available = maxItems - assets.length;
    if (!replacing && files.length > available) throw new Error(`Choose up to ${available} more item${available === 1 ? "" : "s"}.`);
    for (const file of files) {
      const isVideo = file.type.startsWith("video/");
      const limit = isVideo ? 50 : 10;
      if (!accepted.split(",").includes(file.type)) throw new Error(`${file.name} is not a supported photo or video.`);
      if (file.size > limit * 1024 * 1024) throw new Error(`${file.name} is larger than ${limit} MB.`);
    }
  }

  function chooseFiles(files: File[]) {
    try {
      validateFiles(files);
      setMessage("");
      setSelected(files);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Choose different files.");
    }
  }

  async function saveSelected() {
    if (!selected.length) return;
    setBusy(true); setMessage("Uploading your showcase…");
    try {
      for (const file of selected) await uploadFile(file);
      setSelected([]); setMessage("Content saved. New items will be visible to brands after approval.");
      if (addInput.current) addInput.current.value = "";
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "The upload could not be saved."); }
    finally { setBusy(false); }
  }

  async function replace(assetId: string, file?: File) {
    if (!file) return;
    setBusy(true); setMessage("Replacing showcase item…");
    try {
      validateFiles([file], true);
      await uploadFile(file, assetId);
      setMessage("Item replaced. It will be visible to brands after approval.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "The item could not be replaced."); }
    finally { setBusy(false); }
  }

  async function change(action: "remove" | "move", assetId: string, direction?: "earlier" | "later") {
    setBusy(true); setMessage(action === "remove" ? "Removing item…" : "Rearranging showcase…");
    try {
      await api({ action, assetId, ...(direction ? { direction } : {}) });
      setMessage(action === "remove" ? "Item removed." : "Showcase order updated.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "The showcase could not be updated."); }
    finally { setBusy(false); }
  }

  return <div className="content-showcase-editor">
    <div className="showcase-intro">
      <div><span className="eyebrow">Content Showcase</span><h3>Showcase your content</h3><p>Give brands an insight into your personality, creativity and content style. Upload up to 10 photographs or videos from your Instagram profile that best represent you and the content you create.</p></div>
      <div className="showcase-counter" aria-label={`${assets.length} of 10 showcase spaces used`}><strong>{assets.length}</strong><span>/ 10 used</span></div>
    </div>

    {uploadMode ? <div className="showcase-upload-panel">
      <input ref={addInput} className="visually-hidden" id="showcase-files" type="file" accept={accepted} multiple disabled={busy || assets.length >= maxItems} onChange={(event) => chooseFiles(Array.from(event.target.files || []))} />
      <button className="showcase-add-button" type="button" disabled={busy || assets.length >= maxItems} onClick={() => addInput.current?.click()}><UploadCloud size={24} /><span>{assets.length >= maxItems ? "All 10 spaces are in use" : "Choose photographs or videos"}</span><small>Photos up to 10 MB · videos up to 50 MB</small></button>
    </div> : <p className="form-message form-error">Secure media storage needs to be connected before showcase content can be uploaded.</p>}

    {previews.length > 0 && <div className="showcase-selection"><div className="showcase-selection-head"><h4>Preview before uploading</h4><button type="button" className="icon-button" onClick={() => setSelected([])} aria-label="Clear selected files"><X size={18} /></button></div><div className="content-showcase-grid">{previews.map((preview) => <div className="showcase-tile" key={`${preview.file.name}-${preview.file.lastModified}`}>{preview.video ? <video src={preview.url} controls playsInline preload="metadata" /> : <Image src={preview.url} alt={`Preview of ${preview.file.name}`} fill unoptimized sizes="(max-width: 760px) 45vw, 260px" />}<span className="showcase-type">{preview.video ? <Film size={15} /> : <ImagePlus size={15} />}</span></div>)}</div><button className="button button-dark button-small" type="button" disabled={busy} onClick={saveSelected}>{busy ? "Uploading…" : `Upload ${selected.length} item${selected.length === 1 ? "" : "s"}`}</button></div>}

    {message && <p className="showcase-message" role="status">{message}</p>}
    {assets.length ? <div className="content-showcase-grid">{assets.map((asset, index) => <article className="showcase-item" key={asset.id}>
      <div className="showcase-tile">{asset.type === "video" ? <video src={asset.url} controls playsInline preload="metadata" aria-label={`Showcase video ${index + 1}`} /> : <Image src={asset.url} alt={asset.altText || `Showcase photograph ${index + 1}`} fill sizes="(max-width: 760px) 45vw, 260px" />}<span className="showcase-number">{index + 1}</span><span className={`showcase-review ${asset.approved ? "approved" : "pending"}`}>{asset.approved ? "Live" : "Review"}</span></div>
      <div className="showcase-actions">
        <button type="button" disabled={busy || index === 0} onClick={() => change("move", asset.id, "earlier")} aria-label={`Move item ${index + 1} earlier`}><ChevronLeft size={17} /></button>
        <button type="button" disabled={busy || index === assets.length - 1} onClick={() => change("move", asset.id, "later")} aria-label={`Move item ${index + 1} later`}><ChevronRight size={17} /></button>
        <input ref={(node) => { replaceInputs.current[asset.id] = node; }} className="visually-hidden" type="file" accept={accepted} onChange={(event) => replace(asset.id, event.target.files?.[0])} />
        <button type="button" disabled={busy} onClick={() => replaceInputs.current[asset.id]?.click()} aria-label={`Replace item ${index + 1}`}><RefreshCw size={16} /></button>
        <button className="danger" type="button" disabled={busy} onClick={() => change("remove", asset.id)} aria-label={`Remove item ${index + 1}`}><Trash2 size={16} /></button>
      </div>
    </article>)}</div> : !previews.length && <div className="showcase-empty"><ImagePlus size={28} /><p>Your showcase is ready for its first Instagram photo or video.</p></div>}
    <p className="source-note">New or replaced items are checked by Inflascope before brands can see them. You can update this showcase whenever you like.</p>
  </div>;
}
