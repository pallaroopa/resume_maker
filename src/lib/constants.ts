// Page dimensions at 96 DPI (for CSS rendering)
export const PAGE_DIMENSIONS = {
  letter: { width: 816, height: 1056 }, // 8.5" x 11" at 96 DPI
  a4: { width: 794, height: 1123 },     // 210mm x 297mm at 96 DPI
} as const;

// Page dimensions in TWIPs (for docx generation)
export const PAGE_TWIPS = {
  letter: { width: 12240, height: 15840 },
  a4: { width: 11906, height: 16838 },
} as const;

// Margins in TWIPs (0.5 inch = 720 TWIPs)
export const PAGE_MARGINS_TWIPS = 720;

// Default skill categories
export const DEFAULT_SKILL_CATEGORIES = [
  'Languages',
  'Frameworks & Libraries',
  'Tools & Platforms',
  'Databases',
] as const;

// Max featured projects
export const MAX_FEATURED_PROJECTS = 4;

// Max photo file size (5MB)
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

// Accepted photo MIME types
export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'] as const;

// Debounce delay for preview updates (ms)
export const PREVIEW_DEBOUNCE_MS = 300;

// localStorage key
export const STORAGE_KEY = 'resumeforge_data';
