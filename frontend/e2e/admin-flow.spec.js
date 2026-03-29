import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate as admin
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('access_token', 'mock-jwt-token');
      sessionStorage.setItem('user', JSON.stringify({
        id: 1, full_name: 'Admin User', email: 'admin@test.hu', role: 'admin',
      }));
    });

    // Mock all API endpoints
    await page.route('**/api/stats/daily', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ total_revenue: 125000, total_orders: 42, revenue_change: 5.2, orders_change: -2.1 }),
      });
    });
    await page.route('**/api/stats/weekly', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          daily_stats: Array(7).fill(null).map((_, i) => ({ total_orders: 10 + i, total_revenue: 30000 + i * 5000 })),
        }),
      });
    });
    await page.route('**/api/stats/popular-items**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { name: 'Margherita', total_orders: 25, total_revenue: 65000 },
          { name: 'Carbonara', total_orders: 20, total_revenue: 64000 },
        ]),
      });
    });
    await page.route('**/api/employees', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, full_name: 'Kiss Anna', email: 'anna@test.hu', role: 'waiter', is_active: true },
          { id: 2, full_name: 'Nagy Béla', email: 'bela@test.hu', role: 'chef', is_active: true },
        ]),
      });
    });
    await page.route('**/api/orders**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, table_number: 5, items: [{ name: 'Pizza' }], waiter_name: 'Anna', ordered_at: '2025-01-01T12:00:00', total_amount: 3200, status: 'pending' },
        ]),
      });
    });
    await page.route('**/api/tables', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, table_number: 1, capacity: 4, x_pos: 100, y_pos: 100, width: 60, height: 60, type: 'table', status: 'available' },
        ]),
      });
    });

    await page.goto('/admin');
  });

  test('loads statistics view by default', async ({ page }) => {
    await expect(page.locator('text=Statisztika').first()).toBeVisible();
    await expect(page.locator('text=125')).toBeVisible({ timeout: 5000 });
  });

  test('navigates to orders view', async ({ page }) => {
    await page.click('text=Rendelések');
    await expect(page.locator('text=Összes rendelés')).toBeVisible({ timeout: 5000 });
  });

  test('navigates to staff view', async ({ page }) => {
    await page.click('text=Személyzet');
    await expect(page.locator('text=Személyzet lista')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Kiss Anna')).toBeVisible();
  });

  test('navigates to floor plan view', async ({ page }) => {
    await page.click('text=Alaprajz');
    await expect(page.locator('text=Alaprajz Tervező').or(page.locator('text=Asztal hozzáadása'))).toBeVisible({ timeout: 5000 });
  });

  test('shows user info in header', async ({ page }) => {
    await expect(page.locator('text=Admin User')).toBeVisible();
    await expect(page.locator('text=Admin').first()).toBeVisible();
  });

  test('logout navigates to login', async ({ page }) => {
    await page.click('text=Kilépés');
    await expect(page).toHaveURL('/login');
  });
});
