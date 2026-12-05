/**
 * Validates a Portuguese NIF (9 digits + modulo 11 check digit).
 */
export function isValidPortugueseNif(nif: string): boolean {
  if (!/^\d{9}$/.test(nif)) return false;
  const firstDigit = nif[0];
  if (!["1", "2", "3", "5", "6", "8", "9"].includes(firstDigit)) return false;

  let sum = 0;
  for (let i = 0; i < 8; i++) {
    sum += Number(nif[i]) * (9 - i);
  }
  const remainder = sum % 11;
  const checkDigit = remainder < 2 ? 0 : 11 - remainder;
  return checkDigit === Number(nif[8]);
}

/** Portuguese postal code, e.g. 4700-001. */
export const PT_POSTAL_CODE_REGEX = /^\d{4}-\d{3}$/;

/** Builds up-to-two-letter initials from a full name ("João Carmo" -> "JC"). */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}
