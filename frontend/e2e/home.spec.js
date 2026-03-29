import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders hero section with restaurant name', async ({ page }) => {
    await expect(page.locator('text=PLATERA').first()).toBeVisible();
  });

  test('renders hero heading', async ({ page }) => {
    await expect(page.locator('text=Autentikus olasz')).toBeVisible();
  });

  test('renders navigation links', async ({ page }) => {
    await expect(page.locator('a[href="#menu"]').first()).toBeVisible();
    await expect(page.locator('a[href="#story"]').first()).toBeVisible();
    await expect(page.locator('a[href="#contact"]').first()).toBeVisible();
  });

  test('renders menu section with categories', async ({ page }) => {
    await expect(page.locator('text=Étlapunk')).toBeVisible();
    await expect(page.locator('text=Előételek')).toBeVisible();
    await expect(page.locator('text=Tészták')).toBeVisible();
    await expect(page.locator('text=Pizzák')).toBeVisible();
    await expect(page.locator('text=Desszertek')).toBeVisible();
  });

  test('switching menu categories updates items', async ({ page }) => {
    // Default is pasta
    await expect(page.locator('text=Spaghetti Carbonara')).toBeVisible();

    // Click appetizers
    await page.click('text=Előételek');
    await expect(page.locator('text=Bruschetta')).toBeVisible();
  });

  test('renders story section', async ({ page }) => {
    await expect(page.locator('text=Történetünk')).toBeVisible();
  });

  test('renders contact section', async ({ page }) => {
    await expect(page.locator('text=kapcsolatba')).toBeVisible();
  });

  test('renders footer with copyright', async ({ page }) => {
    const year = new Date().getFullYear();
    await expect(page.locator(`text=${year} Platera`)).toBeVisible();
  });

  test('login link navigates to login page', async ({ page }) => {
    await page.click('a[href="/login"]');
    await expect(page).toHaveURL('/login');
  });
});
