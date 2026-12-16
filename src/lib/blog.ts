import type { CollectionEntry } from 'astro:content';
import { createSlugger } from './slug';

export type BlogEntry = CollectionEntry<'blog'>;

const WORDS_PER_MINUTE = 200;

export function getReadingTime(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}

export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function sortPostsNewestFirst(entries: BlogEntry[]): BlogEntry[] {
  return [...entries].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export function isVisiblePost(entry: BlogEntry, includeDrafts: boolean): boolean {
  return includeDrafts || !entry.data.draft;
}

/**
 * Resolves a URL/text slug for every entry. An explicit `slug` frontmatter
 * value overrides the title; collisions append `-2`, `-3`, and so on.
 * Sorting by entry id keeps suffix assignment deterministic across builds.
 */
export function resolveBlogSlugs(entries: BlogEntry[]): Map<string, string> {
  const slugger = createSlugger();
  const slugs = new Map<string, string>();

  for (const entry of [...entries].sort((a, b) => a.id.localeCompare(b.id))) {
    const source = entry.data.slug?.trim() || entry.data.title;
    slugs.set(entry.id, slugger(source));
  }

  return slugs;
}
