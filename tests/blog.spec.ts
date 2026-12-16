import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createSlugger, slugify } from '../src/lib/slug';

test.describe('slug utility', () => {
  test('normalizes text and resolves collisions deterministically', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
    expect(slugify('Café & Crème Brûlée')).toBe('cafe-creme-brulee');
    expect(slugify('  ---Multiple   Spaces & Punctuation---  ')).toBe(
      'multiple-spaces-punctuation',
    );
    expect(slugify('!!!')).toBe('untitled');

    const slugger = createSlugger();
    expect(slugger('Hello World')).toBe('hello-world');
    expect(slugger('Hello World')).toBe('hello-world-2');
    expect(slugger('Hello World!')).toBe('hello-world-3');
  });
});

test.describe('blog', () => {
  test('keeps the blog link hidden in the navbar on homepage and blog', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Blog' })).toHaveCount(
      0,
    );

    await page.goto('/blog/');
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Blog' })).toHaveCount(
      0,
    );
  });

  test('renders the blog index and navigates to the sample post', async ({ page }) => {
    await page.goto('/blog/');

    await expect(page).toHaveTitle('Blog — Yen Chang');
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    await expect(page.getByText('Writing / 1 post')).toBeVisible();

    const postLink = page.getByRole('link', { name: 'Lorem Ipsum' });
    await expect(postLink).toBeVisible();
    await expect(page.getByText('December 1, 2026')).toBeVisible();
    await expect(page.getByText('1 min read')).toBeVisible();
    await expect(
      page.getByText(
        'A sample post demonstrating the blog layout, typography, and syntax highlighting.',
      ),
    ).toBeVisible();

    await postLink.click();
    await expect(page).toHaveURL(/\/blog\/lorem-ipsum\/$/);
    await expect(page).toHaveTitle('Lorem Ipsum — Yen Chang');
    await expect(page.getByRole('heading', { level: 1, name: 'Lorem Ipsum' })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'A heading in the sample post' }),
    ).toBeVisible();
    await expect(page.locator('.prose pre.astro-code')).toBeVisible();

    await page.getByRole('link', { name: '← All posts' }).click();
    await expect(page).toHaveURL(/\/blog\/$/);
  });

  test('excludes the dev-only writer routes from the production build', async ({ request }) => {
    const adminPage = await request.get('/admin');
    expect(adminPage.status()).toBe(404);

    const adminApi = await request.post('/api/admin/posts', {
      data: { title: 'Test', date: '2026-12-16', description: 'Desc', body: 'Hello' },
    });
    expect(adminApi.status()).toBe(404);
  });

  test('has no automatically detectable accessibility violations on /blog/', async ({
    page,
  }) => {
    await page.goto('/blog/');
    const lightResults = await new AxeBuilder({ page }).analyze();
    expect(lightResults.violations).toEqual([]);

    await page.getByRole('button', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkResults = await new AxeBuilder({ page }).analyze();
    expect(darkResults.violations).toEqual([]);
  });

  test('has no automatically detectable accessibility violations on post page', async ({
    page,
  }) => {
    await page.goto('/blog/lorem-ipsum/');
    const lightResults = await new AxeBuilder({ page }).analyze();
    expect(lightResults.violations).toEqual([]);

    await page.getByRole('button', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkResults = await new AxeBuilder({ page }).analyze();
    expect(darkResults.violations).toEqual([]);
  });

  test('matches the visual baselines', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page).toHaveScreenshot('blog-index.png', {
      fullPage: true,
      animations: 'disabled',
    });

    await page.goto('/blog/lorem-ipsum/');
    await expect(page).toHaveScreenshot('blog-post.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });
});
