/**
 * urlParser.ts - URL detection and formatting utilities
 */

const GOOGLE_SEARCH_URL = 'https://www.google.com/search?q=';

/**
 * Determines if a string is likely a URL rather than a search query
 */
export function isUrl(input: string): boolean {
  const urlPattern = /^(https?:\/\/|www\.)/i;
  // Domain pattern: something.something with at least a 2-char TLD
  const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+/;
  
  // If it has spaces (and isn't just whitespace around a URL), it's probably a search query
  if (/\s/.test(input.trim())) {
    return false;
  }
  
  return urlPattern.test(input) || domainPattern.test(input);
}

/**
 * Formats user input into a proper URL or a search engine query URL
 */
export function formatUrl(input: string): string {
  const trimmed = input.trim();
  
  if (trimmed.length === 0) {
    return 'about:blank';
  }
  
  if (isUrl(trimmed)) {
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      return `https://${trimmed}`;
    }
    return trimmed;
  }
  
  // It's a search query
  return `${GOOGLE_SEARCH_URL}${encodeURIComponent(trimmed)}`;
}
