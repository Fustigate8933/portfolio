import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('résumé homepage', () => {
  test('exposes the essential navigation and contact links', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Yen Chang');
    await expect(page.getByRole('heading', { level: 1, name: /Yen Chang/i })).toBeVisible();
    await expect(
      page.getByText(
        'Computer Science student at the University of Waterloo building reliable software, agentic developer tools, and high-performance ML systems.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /^GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/Fustigate8933',
    );
    await expect(page.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/yen-chang-uw',
    );
    await expect(page.getByRole('link', { name: /^Email/ })).toHaveAttribute(
      'href',
      'mailto:ian.chang@uwaterloo.ca',
    );
    await expect(
      page.getByRole('link', { name: 'Paper (PDF) (opens in a new tab)' }),
    ).toHaveAttribute('href', '/SinDiT.pdf');
    await expect(page.locator('body')).not.toContainText(/\(\d{1,3}\)-\d{3}-\d{4}/);

    await page.getByRole('navigation').getByRole('link', { name: 'Experience' }).click();
    await expect(page).toHaveURL(/#experience$/);
    await expect(page.getByRole('heading', { name: 'Experience' })).toBeInViewport();
  });

  test('offers an accessible, persistent theme preference', async ({ page }) => {
    await page.goto('/');

    const themeControl = page.getByRole('group', { name: 'Theme preference' });
    const system = themeControl.getByRole('button', { name: 'System' });
    const light = themeControl.getByRole('button', { name: 'Light' });
    const dark = themeControl.getByRole('button', { name: 'Dark' });

    await expect(themeControl).toBeVisible();
    await expect(system).toHaveAttribute('aria-pressed', 'true');
    await expect(light).toHaveAttribute('aria-pressed', 'false');
    await expect(dark).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');

    await light.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(light).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('yen-chang-theme')))
      .toBe('light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(light).toHaveAttribute('aria-pressed', 'true');

    await dark.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(dark).toHaveAttribute('aria-pressed', 'true');

    await system.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(system).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('yen-chang-theme')))
      .toBe('system');
  });

  test('applies a stored theme before the page becomes interactive', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('yen-chang-theme', 'dark'));
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('has no automatically detectable critical accessibility violations', async ({
    page,
  }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('matches the visual baseline', async ({ page }) => {
    await page.goto('/');
    // Native media controls paint buffered ranges inconsistently between runs, so mask the
    // video surface; its size and position are still captured by the screenshot.
    await expect(page).toHaveScreenshot('home.png', {
      fullPage: true,
      animations: 'disabled',
      mask: [page.locator('video')],
    });
  });
});
