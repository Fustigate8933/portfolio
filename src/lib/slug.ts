/**
 * Text-based slug generation following github-slugger conventions:
 * lowercase, transliterate/strip diacritics, remove punctuation and symbols,
 * convert whitespace to hyphens, collapse repeated hyphens, and trim hyphens.
 *
 * Implemented inline instead of adding `github-slugger` as a dependency: the
 * algorithm is small, fails predictably, and needs no shared GitHub state.
 * Collision suffixes (`-2`, `-3`, ...) are applied by `createSlugger`.
 */
export function slugify(input: string): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'untitled';
}

export function createSlugger(): (input: string) => string {
  const used = new Set<string>();

  return (input: string) => {
    const base = slugify(input);
    let candidate = base;
    let suffix = 2;

    while (used.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }

    used.add(candidate);
    return candidate;
  };
}
