/**
 * SearchService - Handles web search functionality
 * Uses a simple Google search scraping approach for results
 */

import {SearchResult} from '../store/browserStore';
import {parseGoogleResults} from '../utils/htmlParser';

const GOOGLE_SEARCH_URL = 'https://www.google.com/search?q=';

/**
 * Performs a web search and returns structured results
 */
export async function performSearch(query: string): Promise<SearchResult[]> {
  try {
    const searchUrl = `${GOOGLE_SEARCH_URL}${encodeURIComponent(query)}`;

    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        Accept: 'text/html',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`);
    }

    const html = await response.text();
    const results = parseGoogleResults(html);

    if (results.length === 0) {
      // Fallback: return a direct link to google search
      return [
        {
          title: `Search: ${query}`,
          snippet: 'Tap to open full search results',
          url: searchUrl,
        },
      ];
    }

    return results;
  } catch (error) {
    console.error('Search error:', error);
    // Return URL-based fallback
    return [
      {
        title: `Search: ${query}`,
        snippet: 'Tap to open in browser',
        url: `${GOOGLE_SEARCH_URL}${encodeURIComponent(query)}`,
      },
    ];
  }
}

export {isUrl, formatUrl} from '../utils/urlParser';
