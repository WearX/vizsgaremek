import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('renders login form', async ({ page }) => {
    await expect(page.locator('text=Platera').first()).toBeVisible();
    await expect(page.locator('input#email')).toBeVisible();
    await expect(page.locator('input#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('submit button shows "Bejelentkezés"', async ({ page }) => {
    await expect(page.locator('button[type="submit"]')).toHaveText('Bejelentkezés');
  });

  test('shows validation when fields are empty', async ({ page }) => {
    // HTML5 required validation prevents submission
    await page.click('button[type="submit"]');
    // Page should still be on login (no navigation)
    await expect(page).toHaveURL('/login');
  });

  test('shows error on invalid credentials', async ({ page }) => {
    // Mock the API to return 401
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Hibás email vagy jelszó' }),
      });
    });

    await page.fill('input#email', 'bad@test.hu');
    await page.fill('input#password', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator('text=Bejelentkezési hiba').or(page.locator('text=Hibás'))).toBeVisible({ timeout: 5000 });
  });

  test('successful login redirects to dashboard', async ({ page }) => {
    // Mock login API
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          token: 'mock-jwt-token',
          user: { id: 1, full_name: 'Test Admin', email: 'admin@test.hu', role: 'admin' },
        }),
      });
    });

    await page.fill('input#email', 'admin@test.hu');
    await page.fill('input#password', 'password123');
    await page.click('button[type="submit"]');

    // Should redirect to admin dashboard
    await expect(page).toHaveURL('/admin', { timeout: 5000 });
  });

  test('"Vissza a főoldalra" navigates home', async ({ page }) => {
    await page.click('text=Vissza a főoldalra');
    await expect(page).toHaveURL('/');
  });

  test('shows copyright text', async ({ page }) => {
    const year = new Date().getFullYear();
    await expect(page.locator(`text=${year} Platera`)).toBeVisible();
  });
});
