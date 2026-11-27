export interface Post {
  slug: string;
  title: string;
  /** Título curto para menus e cards. */
  shortTitle: string;
  description: string;
  /** ISO 8601 */
  date: string;
  updated?: string;
  readingMinutes: number;
  keywords: string[];
  /** Corpo em Markdown. */
  body: string;
}
