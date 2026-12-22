import crypto from "node:crypto";

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return { cloudName, apiKey, apiSecret };
}

/**
 * Generates a Cloudinary REST API SHA-1 signature for signed uploads.
 */
export function buildCloudinarySignature(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${serialized}${apiSecret}`)
    .digest("hex");
}

export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return "Formato inválido. Envie apenas JPG, PNG ou WebP.";
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    return "A imagem deve ter no máximo 5 MB.";
  }
  return null;
}

export async function uploadImageToCloudinary(
  file: File,
  folder = "biazini-veiculos"
): Promise<{ secureUrl: string; publicId: string }> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("Cloudinary não configurado nas variáveis de ambiente.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = buildCloudinarySignature({ folder, timestamp }, config.apiSecret);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Falha no upload para o Cloudinary (${response.status}): ${text.slice(0, 120)}`);
  }

  const data = (await response.json()) as { secure_url?: string; public_id?: string };
  if (!data.secure_url || !data.public_id) {
    throw new Error("Resposta inválida do Cloudinary.");
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
  };
}
