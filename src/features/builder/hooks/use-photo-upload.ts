import { useRef, useState } from "react";
import { getUploadSignature, uploadImageFallback } from "@/lib/api";
import { isUnauthorized, useSessionExpired } from "@/features/auth/use-session-expired";
import { insights } from "@/lib/insights";
import { compressImage } from "../lib/compress-image";
import type { BuilderState } from "../types";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

async function uploadDirect(
  file: Blob,
  filename: string,
): Promise<{ url: string; publicId: string | null } | null> {
  try {
    const sig = await getUploadSignature();
    if (!sig) return null;
    const form = new FormData();
    form.append("file", file, filename);
    form.append("api_key", sig.apiKey);
    form.append("timestamp", sig.timestamp.toString());
    form.append("signature", sig.signature);
    form.append("folder", sig.folder);
    const res = await fetch(sig.uploadUrl, { method: "POST", body: form });
    if (!res.ok) return null;
    const data = (await res.json()) as { secure_url?: string; public_id?: string };
    return data.secure_url ? { url: data.secure_url, publicId: data.public_id ?? null } : null;
  } catch (err) {
    if (isUnauthorized(err)) throw err;
    return null; // fall back to server-assisted upload
  }
}

export function usePhotoUpload(updateState: (updates: Partial<BuilderState>) => void) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  /** The chosen file of the photo on the card, kept on this device for "Match my photo". */
  const [file, setFile] = useState<File | null>(null);
  const onExpired = useSessionExpired();
  /** Raised by `cancel`, so an upload started before it is ignored. */
  const run = useRef(0);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const rawFile = input.files?.[0];
    if (!rawFile) return;
    setUploadError("");

    if (!ALLOWED_TYPES.includes(rawFile.type)) {
      setUploadError("Unsupported format. Please upload a JPEG, PNG, or WebP image.");
      input.value = "";
      return;
    }
    if (rawFile.size > MAX_SIZE_BYTES) {
      setUploadError("File size exceeds the 10 MB limit.");
      input.value = "";
      return;
    }

    const mine = run.current;
    setIsUploading(true);
    try {
      const small = await compressImage(rawFile);
      const result =
        (await uploadDirect(small, rawFile.name)) ??
        (await uploadImageFallback(small, rawFile.name));
      if (mine !== run.current) return;
      setFile(rawFile);
      updateState({
        photos: [result.url],
        ...(result.publicId ? { photoPublicId: result.publicId } : {}),
      });
    } catch (err: unknown) {
      if (mine !== run.current) return;
      if (isUnauthorized(err)) {
        onExpired();
        return;
      }
      insights.problem("photo_upload");
      setUploadError(
        err instanceof Error ? err.message : "Network error uploading file. Please try again.",
      );
      console.error("Upload error:", err);
    } finally {
      if (mine === run.current) setIsUploading(false);
      input.value = "";
    }
  };

  const removePhoto = () => {
    updateState({ photos: [], photoPublicId: undefined });
    setFile(null);
    setUploadError("");
  };

  /** The form was emptied: drop what is on its way. */
  const cancel = (): void => {
    run.current += 1;
    setIsUploading(false);
    setUploadError("");
    setFile(null);
  };

  return { file, isUploading, uploadError, handleUpload, removePhoto, cancel };
}
