import { describe, expect, it } from "vitest";
import {
  isHttpImageUrl,
  validateCreateVehicleInput,
  validateUpdateVehicleInput,
} from "@/lib/validation";

describe("vehicle input validation", () => {
  it("accepts a valid vehicle creation payload with http and https image urls", () => {
    const result = validateCreateVehicleInput({
      brand: "Hyundai",
      model: "HB20",
      version: "1.0 Comfort",
      year: "2022/2022",
      km: 35000,
      price: 59900,
      category: "Hatch",
      transmission: "Manual",
      fuel: "Flex",
      images: [
        "https://cdn.example.com/hb20.jpg",
        "http://cdn.example.com/hb20-2.jpg",
        "/logo.jpeg",
      ],
    });
    expect(result.ok).toBe(true);
    expect(isHttpImageUrl("https://cdn.example.com/hb20.jpg")).toBe(true);
    expect(isHttpImageUrl("http://cdn.example.com/hb20.jpg")).toBe(true);
    expect(isHttpImageUrl("/vehicles/hb20.jpg")).toBe(false);
    expect(isHttpImageUrl("javascript:alert(1)")).toBe(false);
  });

  it("rejects unsafe image protocols and invalid prices", () => {
    const badImage = validateCreateVehicleInput({
      brand: "Ford",
      model: "Ka",
      year: "2020/2020",
      price: 45000,
      images: ["javascript:alert(1)"],
    });
    expect(badImage.ok).toBe(false);

    const badPrice = validateCreateVehicleInput({
      brand: "Ford",
      model: "Ka",
      year: "2020/2020",
      price: 50,
    });
    expect(badPrice.ok).toBe(false);
  });

  it("ignores unknown fields on update (prevents mass assignment)", () => {
    const result = validateUpdateVehicleInput({
      status: "vendido",
      id: "hacked-id",
      slug: "hacked-slug",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ status: "vendido" });
      expect("id" in result.data).toBe(false);
      expect("slug" in result.data).toBe(false);
    }
  });
});
