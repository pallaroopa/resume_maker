interface ValidationResult {
  valid: boolean;
  message?: string;
}

export function validateEmail(email: string): ValidationResult {
  if (!email || email.trim().length === 0) {
    return { valid: false, message: 'Email is required' };
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email.trim())) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  return { valid: true };
}

export function validatePhone(phone: string): ValidationResult {
  if (!phone || phone.trim().length === 0) {
    return { valid: false, message: 'Phone number is required' };
  }
  // International phone: allow +, digits, spaces, hyphens, parens
  const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
  if (!phoneRegex.test(phone.trim())) {
    return { valid: false, message: 'Please enter a valid phone number (e.g., +1 555-123-4567)' };
  }
  return { valid: true };
}

export function validateURL(url: string, fieldName: string = 'URL'): ValidationResult {
  if (!url || url.trim().length === 0) {
    return { valid: true }; // URLs are usually optional
  }
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, message: `${fieldName} must use http or https` };
    }
    return { valid: true };
  } catch {
    return { valid: false, message: `Please enter a valid ${fieldName}` };
  }
}
