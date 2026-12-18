import imageCompression from "browser-image-compression";
import { uploadBlogImageFn } from "@/lib/blog-upload.functions";

/** Uploads an image to the private blog bucket and returns a permanent public URL. */
export async function uploadBlogImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Format non supporté : choisissez une image.");
  }

  let payload: Blob = file;
  try {
    payload = await imageCompression(file, {
      maxSizeMB: 0.9,
      maxWidthOrHeight: 1800,
      useWebWorker: true,
      fileType: "image/jpeg",
    });
  } catch {
    payload = file;
  }

  const form = new FormData();
  form.append("file", new File([payload], "image.jpg", { type: payload.type || "image/jpeg" }));
  const { url } = await uploadBlogImageFn({ data: form });
  return url;
}
