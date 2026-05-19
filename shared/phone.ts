/**
 * A phone number with its country code, or null. Without a code, a 10-digit mobile
 * number is Indian: 098765 43210 -> +919876543210
 */
export function toFullNumber(text: string) {
  const compact = text.replace(/^tel:/i, "").replace(/[\s().\-\u2010-\u2015\u00a0]/g, "");
  const indian = compact.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  if (indian) return `+91${indian[1]}`;
  const number = compact.replace(/^00/, "+");
  return /^\+[1-9]\d{6,14}$/.test(number) ? number : null;
}
