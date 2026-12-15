/**
 * Name necklace designs from the Mahseri workshop catalogue.
 *
 * Add one entry per design and put its photo in /public/designs/ (square, ~1200 px, JPG or WebP).
 * The gallery on the name necklace page shows only when this list has entries.
 * Weight comes from the customer's Light / Classic / Heavy choice; the fee is
 * customNameConfig.designFeeCatalogue unless a design sets its own.
 */
export type NameDesign = {
  code: string; // e.g. "MN-01"
  image: string; // e.g. "/designs/mn-01.jpg"
  designFee?: number;
};

export const nameDesigns: NameDesign[] = [];

export const DESIGN_CODE_PATTERN = /^MN-\d{2,3}$/;

export function findDesign(code: string | undefined) {
  return code ? nameDesigns.find((design) => design.code === code) : undefined;
}
