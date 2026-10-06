import { expect, test } from '@playwright/test';
import { healthResponseSchema, readyResponseSchema } from '@pixel/contracts';

const companyId = '507f1f77bcf86cd799439011';
const routes = [
  ['/login', 'Tu próxima idea empieza aquí.'],
  ['/dashboard', 'El criterio detrás de cada idea.'],
  ['/companies', 'Cada marca, su propio Pixel.'],
  ['/company/' + companyId, 'Una marca. Un criterio propio.'],
  ['/company/' + companyId + '/brand', 'La esencia antes de la forma.'],
  ['/company/' + companyId + '/pixel', 'La identidad toma forma.'],
  ['/company/' + companyId + '/chat', 'Un espacio para pensar juntos.'],
] as const;

test('all requested routes render an honest shell and reload correctly', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [path, title] of routes) {
    await page.goto(path);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)).toBe(true);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('frontend proxy reaches the real API and MongoDB', async ({ request }) => {
  await expect.poll(async () => {
    try { return (await request.get('/api/ready')).status(); } catch { return 0; }
  }, { timeout: 15_000 }).toBe(200);
  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(healthResponseSchema.parse(await health.json())).toEqual({ status: 'ok', service: 'pixel-api' });
  const ready = await request.get('/api/ready');
  expect(ready.status()).toBe(200);
  expect(readyResponseSchema.parse(await ready.json()).database).toBe('connected');
});

test('navigation works at desktop and mobile widths', async ({ page, isMobile }) => {
  await page.goto('/dashboard');
  if (isMobile) {
    const opener = page.locator('button[aria-controls="mobile-navigation"]');
    await opener.click();
    await expect(opener).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(opener).toHaveAttribute('aria-expanded', 'false');
    await opener.click();
  }
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Empresas', exact: true }).click();
  await expect(page).toHaveURL(/\/companies$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Cada marca, su propio Pixel.', exact: true })).toBeVisible();
  if (isMobile) await expect(page.getByRole('button', { name: 'Abrir navegación', exact: true })).toHaveAttribute('aria-expanded', 'false');
});
