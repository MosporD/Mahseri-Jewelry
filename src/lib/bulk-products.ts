import { categories, gemTypes } from "./seed-data";
import type { ProductInput } from "./types";

export const BULK_COLUMNS = [
  "sku", "name", "name_ar", "collection", "category", "material", "gender", "weight",
  "manufacturing_fee", "labor_fee", "design_fee", "finishing_fee", "making_fee", "price", "image", "description", "description_ar", "in_stock", "badge", "id"
] as const;

const collections = ["gold", "silver", "gems"];
const materials = ["21K Gold", "18K Gold", "925 Silver", "Gemstone"];
const genders = ["Her", "Him", "Both"];

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function pick(list: string[], value: string) {
  return list.find((item) => item.toLowerCase() === value.trim().toLowerCase());
}

/** Turns one spreadsheet row into a product, or a list of problems to fix first. */
export function rowToProduct(row: Record<string, string>): { product?: ProductInput; errors: string[] } {
  const errors: string[] = [];
  const name = row.name || "";
  if (!name) errors.push("name is empty");
  const collection = pick(collections, row.collection || "gold");
  if (!collection) errors.push(`collection "${row.collection}" must be gold, silver or gems`);
  const category = pick([...categories, ...gemTypes], row.category || "");
  if (!category) errors.push(`category "${row.category}" is not one of the shop categories`);
  const material = pick(materials, row.material || "");
  if (!material) errors.push(`material "${row.material}" must be 21K Gold, 18K Gold, 925 Silver or Gemstone`);
  const gender = pick(genders, row.gender || "Both") || "Both";
  const grams = Number.parseFloat((row.weight || "").replace(",", "."));
  if (material !== "Gemstone" && !(grams > 0)) errors.push("weight (grams) is needed for live gold/silver pricing");
  const price = Number(row.price || 1) || 1;
  const makingFee = Number(row.making_fee || 0) || 0;
  const inStockRaw = (row.in_stock || "yes").toLowerCase();
  const id = slugify(row.id || `${name}${row.sku ? `-${row.sku}` : ""}`);
  if (!id) errors.push("could not make an id from the name");
  if (errors.length) return { errors };
  return {
    errors,
    product: {
      id,
      sku: row.sku || id.toUpperCase().slice(0, 24),
      name,
      name_ar: row.name_ar || null,
      collection: collection as ProductInput["collection"],
      category: category as string,
      material: material as string,
      gender: gender as ProductInput["gender"],
      price,
      weight: grams > 0 ? `${grams} g` : "",
      making_fee: makingFee,
      manufacturing_fee: Number(row.manufacturing_fee || 0) || 0,
      labor_fee: Number(row.labor_fee || 0) || 0,
      design_fee: Number(row.design_fee || 0) || 0,
      finishing_fee: Number(row.finishing_fee || 0) || 0,
      badge: row.badge || null,
      art: null,
      image: row.image || null,
      description: row.description || null,
      description_ar: row.description_ar || null,
      in_stock: !["no", "false", "0", "n"].includes(inStockRaw)
    }
  };
}
