import type { APIRoute } from 'astro';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { slugify } from '../lib/slug';

export const prerender = false;

const CONTENT_DIR = path.resolve(process.cwd(), 'src', 'content', 'blog');
const SAFE_SLUG = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_BODY_BYTES = 500_000;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

const normalizeNewlines = (value: string) => value.replace(/\r\n?/g, '\n');

export const POST: APIRoute = async ({ request }) => {
  if (!import.meta.env.DEV) return json({ error: 'Not found.' }, 404);

  const raw = await request.text();
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
    return json({ error: 'Post is too large.' }, 413);
  }

  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return json({ error: 'Invalid JSON body.' }, 400);
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const date = typeof payload.date === 'string' ? payload.date.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const body = typeof payload.body === 'string' ? normalizeNewlines(payload.body) : '';
  const rawSlug = typeof payload.slug === 'string' ? payload.slug.trim() : '';

  const rawTags = payload.tags;
  let tags: string[] = [];
  if (Array.isArray(rawTags)) {
    tags = rawTags.filter((tag): tag is string => typeof tag === 'string').map((t) => t.trim());
  } else if (typeof rawTags === 'string') {
    tags = rawTags.split(',').map((t) => t.trim());
  }
  tags = [...new Set(tags.filter(Boolean))];

  if (!title) return json({ error: 'Title is required.' }, 400);
  if (!description) return json({ error: 'Description is required.' }, 400);
  if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    return json({ error: 'Date must be valid and formatted as YYYY-MM-DD.' }, 400);
  }

  if (rawSlug && (rawSlug.includes('..') || /[/\\]/.test(rawSlug))) {
    return json({ error: 'Slug cannot contain path separators or traversal.' }, 400);
  }

  const slug = slugify(rawSlug || title);
  if (!SAFE_SLUG.test(slug) || slug.includes('..')) {
    return json({ error: 'Slug is invalid.' }, 400);
  }

  const filename = `${slug}.md`;
  const fullPath = path.resolve(CONTENT_DIR, filename);
  if (path.dirname(fullPath) !== CONTENT_DIR || path.basename(fullPath) !== filename) {
    return json({ error: 'Resolved path escapes the blog content directory.' }, 400);
  }

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `slug: ${JSON.stringify(slug)}`,
    `date: ${JSON.stringify(date)}`,
    `description: ${JSON.stringify(description)}`,
    ...(tags.length > 0 ? ['tags:', ...tags.map((tag) => `  - ${JSON.stringify(tag)}`)] : []),
    '---',
    '',
    body.replace(/\s+$/, ''),
    '',
  ].join('\n');

  try {
    await fs.mkdir(CONTENT_DIR, { recursive: true });
    await fs.writeFile(fullPath, frontmatter, { encoding: 'utf8', flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      return json({ error: `A post with slug "${slug}" already exists.` }, 409);
    }
    throw error;
  }

  return json({ ok: true, slug, path: `src/content/blog/${filename}` }, 201);
};
