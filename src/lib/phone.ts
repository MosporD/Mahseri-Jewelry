/** Normalises a Jordanian mobile to international digits for wa.me (0791234567 -> 962791234567). */
export function normalizeJordanPhone(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `962${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith("7")) digits = `962${digits}`;
  return /^\d{10,15}$/.test(digits) ? digits : null;
}
