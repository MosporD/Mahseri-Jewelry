/**
 * Phones that should skip heavy media: data saver on, slow network, or very little memory/CPU.
 * They get the still poster instead.
 */
export function preferLite() {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && /(^|-)[23]g$/.test(nav.connection.effectiveType)) return true;
  if (nav.deviceMemory && nav.deviceMemory <= 2) return true;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) return true;
  return false;
}
