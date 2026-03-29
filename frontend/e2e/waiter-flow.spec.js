import { test, expect } from '@playwright/test';

const mockTables = [
  { id: 1, table_number: 1, capacity: 4, status: 'available', x_pos: 0, y_pos: 0 },
  { id: 2, table_number: 2, capacity: 2, status: 'occupied', x_pos: 0, y_pos: 0 },
  { id: 3, table_number: 3, capacity: 6, status: 'reserved', x_pos: 0, y_pos: 0 },
];

const mockMenu = [
  { id: 1, name: 'Margherita', price: 2600, category_id: 1, category_name: 'pizza' },
  { id: 2, name: 'Carbonara', price: 3200, category_id: 2, category_name: 'pasta' },
];

const mockOrders = [
  {
    id: 1,
    table_id: 2,
    table_number: 2,
    status: 'pending',
    items: [{ id: 1, name: 'Margherita', quantity: 1, unit_price: 2600, status: 'pending' }],
    total_amount: 2600,
    ordered_at: '2025-01-01T12:00:00',
    waiter_name: 'Test Waiter',
  },
];

test.describe('Waiter Dashboard Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('access_token', 'mock-jwt-token');
      sessionStorage.setItem('user', JSON.stringify({
        id: 2, full_name: 'Test Waiter', email: 'waiter@test.hu', role: 'waiter',
      }));
    });

    await page.route('**/api/tables', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockTables) });
    });
    await page.route('**/api/menu', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockMenu) });
    });
    await page.route('**/api/orders**', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockOrders) });
      } else {
        route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      }
    });
    await page.route('**/api/cart**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 1, items: [] }) });
    });
    await page.route('**/api/bills**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 1 }) });
    });

    await page.goto('/waiter');
  });

  test('renders waiter dashboard with tables', async ({ page }) => {
    // Should see table numbers
    await expect(page.locator('text=1').first()).toBeVisible({ timeout: 5000 });
  });

  test('renders menu items', async ({ page }) => {
    await expect(page.locator('text=Margherita').first()).toBeVisible({ timeout: 5000 });
  });

  test('shows logout button', async ({ page }) => {
    await expect(page.locator('text=Kilépés').or(page.locator('text=Kijelentkezés'))).toBeVisible({ timeout: 5000 });
  });
});
