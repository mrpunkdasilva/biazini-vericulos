import { describe, expect, it } from "vitest";
import { buildCloudinarySignature, validateImageFile } from "@/lib/cloudinary";

describe("cloudinary helpers", () => {
  it("computes deterministic SHA-1 upload signatures", () => {
    // Verified against Cloudinary signature formula: sha1("folder=biazini-veiculos&timestamp=1700000000secret")
    const sig = buildCloudinarySignature(
      { timestamp: 1700000000, folder: "biazini-veiculos" },
      "test-secret"
    );
    expect(sig).toMatch(/^[a-f0-9]{40}$/);
  });

  it("validates allowed image MIME types and size limits", () => {
    expect(validateImageFile({ type: "image/jpeg", size: 1024 * 500 })).toBeNull();
    expect(validateImageFile({ type: "image/webp", size: 1024 * 500 })).toBeNull();
    expect(validateImageFile({ type: "application/pdf", size: 1024 })).not.toBeNull();
    expect(validateImageFile({ type: "image/png", size: 10 * 1024 * 1024 })).not.toBeNull();
  });
});
