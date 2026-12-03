/**
 * Sanitize text for use in Word documents.
 * Strips HTML but preserves plain text formatting.
 */
export function sanitizeForDocument(input: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>/g, '')
    .trim();
}
