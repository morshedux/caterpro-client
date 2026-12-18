"use client";
import { useState } from "react";
import { ImagePlus, Link2, Upload } from "lucide-react";
import toast from "react-hot-toast";

const IMGBB = process.env.NEXT_PUBLIC_IMGBB_KEY;

/** Image field: paste a URL, or upload to imgbb when a key is configured. Shows a preview. */
export default function ImageInput({ value, onChange, label = "Image", required, error, aspect = "aspect-[4/3]", compact }) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 3 * 1024 * 1024) return toast.error("Image must be smaller than 3 MB");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!data?.data?.display_url) throw new Error();
      onChange(data.data.display_url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed, paste an image URL instead");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">
        {label} {required && <span className="text-error">*</span>}
      </span>
      <div className={`flex gap-3 ${compact ? "items-center" : "flex-col sm:flex-row"}`}>
        <div className={`${compact ? "h-14 w-14" : `${aspect} w-full sm:w-40`} shrink-0 overflow-hidden rounded-field border border-base-300 bg-base-200`}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="preview" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.opacity = 0.2)} />
          ) : (
            <div className="grid h-full w-full place-items-center text-base-content/30">
              <ImagePlus className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <label className={`input w-full ${error ? "input-error" : ""}`}>
            <Link2 className="h-4 w-4 opacity-50" />
            <input
              type="url"
              placeholder="https://… image URL"
              value={value || ""}
              onChange={(e) => onChange(e.target.value.trim())}
            />
          </label>
          {IMGBB && (
            <label className="btn btn-sm btn-outline w-full sm:w-auto">
              {uploading ? <span className="loading loading-spinner loading-xs" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading…" : "Upload from device"}
              <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} disabled={uploading} />
            </label>
          )}
          {error && <p className="text-xs text-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}
