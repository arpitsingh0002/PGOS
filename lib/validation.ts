// Phase F input validation — pure functions, no UI, no dependencies.
//
// These are the light shared checks for ALL new forms. They sit next to
// the zod schemas in lib/validations/index.ts (which stay the per-form
// source of truth); call these helpers in form submit handlers before
// the zod parse, or on their own in small forms that don't use zod.
// Every helper is pure: same input, same output, no storage, no DOM.

// ---------------------------------------------------------------------
// Strings
// ---------------------------------------------------------------------

/** Non-empty after trimming, at least `min` characters. */
export function requiredString(value: unknown, min = 1): boolean {
  return typeof value === 'string' && value.trim().length >= min;
}

// ---------------------------------------------------------------------
// Phone — Indian 10-digit mobile (6-9 start), optional +91 / 91 / 0
// ---------------------------------------------------------------------

export function validPhone(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const digits = value.replace(/[\s-]/g, '');
  const stripped = digits.startsWith('+91')
    ? digits.slice(3)
    : digits.startsWith('91') && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  return /^[6-9]\d{9}$/.test(stripped);
}

// ---------------------------------------------------------------------
// Amounts — positive, finite, with a sane upper bound
// ---------------------------------------------------------------------

/** Largest single amount the app ever accepts: Rs 1 crore. */
export const MAX_AMOUNT = 10_000_000;

/** Positive number, at most MAX_AMOUNT. Accepts numeric strings. */
export function validAmount(value: unknown): boolean {
  const num = typeof value === 'string' ? Number(value.trim()) : value;
  return (
    typeof num === 'number' &&
    Number.isFinite(num) &&
    num > 0 &&
    num <= MAX_AMOUNT
  );
}

// ---------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------

/** Real calendar date in YYYY-MM-DD form. */
export function validDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Date is today or in the future (due dates, visit dates, move-in dates).
 * Pass `today` only in tests; defaults to the local today.
 */
export function validDateNotPast(value: unknown, today: string = new Date().toISOString().slice(0, 10)): boolean {
  return validDate(value) && (value as string) >= today;
}

// ---------------------------------------------------------------------
// Rating — 1 to 5, whole numbers only (mess feedback)
// ---------------------------------------------------------------------

export function validRating(value: unknown): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

// ---------------------------------------------------------------------
// Text sanitising — neutralise HTML before it is stored or rendered
// ---------------------------------------------------------------------

/** Escape the five characters that let text break out into HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strip <script> blocks, trim, collapse blank lines, cap length, then
 * escape. Use on every free-text field (complaints, notes, feedback,
 * visit messages) before saving it to the store.
 */
export function sanitizeText(value: unknown, maxLength = 2000): string {
  if (typeof value !== 'string') return '';
  const withoutScripts = value.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  return escapeHtml(withoutScripts.trim().replace(/\n{3,}/g, '\n\n')).slice(0, maxLength);
}
