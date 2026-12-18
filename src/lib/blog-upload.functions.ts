import { createServerFn } from "@tanstack/react-start";
import { requireAdminMiddleware } from "@/lib/admin-guard.server";

const MAX_BYTES = 3 * 1024 * 1024;

/**
 * Envoie une image du blog dans le bucket privé `blog-images`.
 *
 * Passe par le serveur : le rôle admin vit sur Neon, la règle d'accès du
 * stockage ne peut pas le lire. Le serveur vérifie le rôle, puis écrit avec la
 * clé de service.
 */
export const uploadBlogImageFn = createServerFn({ method: "POST" })
  .middleware([requireAdminMiddleware])
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Envoi invalide.");
    const file = input.get("file");
    if (!(file instanceof File)) throw new Error("Aucune image reçue.");
    if (!file.type.startsWith("image/")) throw new Error("Format non supporté : choisissez une image.");
    if (file.size > MAX_BYTES) throw new Error("Image trop lourde (3 Mo au plus).");
    return file;
  })
  .handler(async ({ data: file }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabaseAdmin.storage
      .from("blog-images")
      .upload(path, new Uint8Array(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
      });
    if (error) throw new Error("L'image n'a pas pu être enregistrée.");
    return { url: `/api/public/blog-image/${path}` };
  });
