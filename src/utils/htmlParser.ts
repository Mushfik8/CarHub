/**
 * htmlParser.ts - Utilities for extracting content from web pages
 */

import { SearchResult } from '../store/browserStore';

const GOOGLE_SEARCH_URL = 'https://www.google.com/search?q=';

/**
 * Extracts search results from Google search HTML
 * In production, you should use the Google Custom Search API instead of scraping
 */
export function parseGoogleResults(html: string): SearchResult[] {
  const results: SearchResult[] = [];

  // Simple regex-based extraction of search result blocks
  // Matches <a href="/url?q=..."><h3>...</h3></a> patterns
  const linkRegex = /<a[^>]*href="\/url\?q=([^&"]+)[^"]*"[^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  const snippetRegex = /<div[^>]*class="[^"]*VwiC3b[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;

  let match;
  const titles: {url: string; title: string}[] = [];

  while ((match = linkRegex.exec(html)) !== null) {
    const url = decodeURIComponent(match[1]);
    const title = match[2].replace(/<[^>]*>/g, '').trim();
    if (url.startsWith('http') && title) {
      titles.push({url, title});
    }
  }

  const snippets: string[] = [];
  while ((match = snippetRegex.exec(html)) !== null) {
    snippets.push(match[1].replace(/<[^>]*>/g, '').trim());
  }

  // Combine titles and snippets
  for (let i = 0; i < titles.length && i < 10; i++) {
    results.push({
      title: titles[i].title,
      url: titles[i].url,
      snippet: snippets[i] || 'No description available',
    });
  }

  return results;
}

/**
 * Strips HTML tags from a string to leave only text
 */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>?/gm, '').trim();
}
