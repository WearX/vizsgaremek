import { test, expect } from '@playwright/test';

const mockOrders = [
  {
    id: 1,
    table_number: 3,
    status: 'pending',
    items: [{ id: 1, name: 'Margherita', quantity: 2, unit_price: 2600, status: 'pending' }],
    ordered_at: '2025-01-01T12:00:00',
    total_amount: 5200,
    waiter_name: 'Anna',
  },
  {
    id: 2,
    table_number: 5,
    status: 'preparing',
    items: [{ id: 2, name: 'Carbonara', quantity: 1, unit_price: 3200, status: 'preparing' }],
    ordered_at: '2025-01-01T12:15:00',
    total_amount: 3200,
    waiter_name: 'Béla',
  },
  {
    id: 3,
    table_number: 1,
    status: 'ready',
    items: [{ id: 3, name: 'Tiramisu', quantity: 1, unit_price: 1800, status: 'ready' }],
    ordered_at: '2025-01-01T11:30:00',
    total_amount: 1800,
    waiter_name: 'Anna',
  },
];

const mockMenu = [
  { id: 1, name: 'Margherita', price: 2600 },
  { id: 2, name: 'Carbonara', price: 3200 },
  { id: 3, name: 'Tiramisu', price: 1800 },
];

test.describe('Chef Dashboard Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('access_token', 'mock-jwt-token');
      sessionStorage.setItem('user', JSON.stringify({
        id: 3, full_name: 'Test Chef', email: 'chef@test.hu', role: 'chef',
      }));
    });

    await page.route('**/api/orders**', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockOrders) });
      } else {
        route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      }
    });
    await page.route('**/api/menu', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockMenu) });
    });

    await page.goto('/chef');
  });

  test('renders chef dashboard', async ({ page }) => {
    // Should see some content after loading
    await expect(page.locator('text=Konyha').or(page.locator('text=Séf'))).toBeVisible({ timeout: 5000 });
  });

  test('shows order statistics', async ({ page }) => {
    // Should show counts for different statuses
    await expect(page.locator('text=Várakozó').or(page.locator('text=Pending'))).toBeVisible({ timeout: 5000 });
  });

  test('shows pending orders', async ({ page }) => {
    await expect(page.locator('text=Margherita').first()).toBeVisible({ timeout: 5000 });
  });

  test('logout navigates to login', async ({ page }) => {
    await page.click('text=Kilépés');
    await expect(page).toHaveURL('/login');
  });
});
