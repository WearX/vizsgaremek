import { test, expect } from '@playwright/test';

test.describe('Authentication Routing', () => {
  test('protected admin route redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL('/login');
  });

  test('protected waiter route redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/waiter');
    await expect(page).toHaveURL('/login');
  });

  test('protected chef route redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/chef');
    await expect(page).toHaveURL('/login');
  });

  test('unknown routes redirect to home', async ({ page }) => {
    await page.goto('/nonexistent-page');
    await expect(page).toHaveURL('/');
  });

  test('unauthorized page renders when navigated to directly', async ({ page }) => {
    await page.goto('/unauthorized');
    await expect(page.locator('text=Hozzáférés megtagadva')).toBeVisible();
  });

  test('unauthorized page has back to login button', async ({ page }) => {
    await page.goto('/unauthorized');
    await page.click('text=Vissza a bejelentkezéshez');
    await expect(page).toHaveURL('/login');
  });
});

test.describe('Authenticated Admin Session', () => {
  test.beforeEach(async ({ page }) => {
    // Set up auth in sessionStorage before navigating
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('access_token', 'mock-jwt-token');
      sessionStorage.setItem('user', JSON.stringify({
        id: 1,
        full_name: 'Test Admin',
        email: 'admin@test.hu',
        role: 'admin',
      }));
    });
  });

  test('admin can access admin dashboard', async ({ page }) => {
    await page.goto('/admin');

    // Mock API calls the dashboard makes
    await page.route('**/api/stats/**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });
    await page.route('**/api/employees', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });

    await expect(page).toHaveURL('/admin');
    await expect(page.locator('text=PLATERA')).toBeVisible();
  });

  test('admin cannot access waiter dashboard', async ({ page }) => {
    await page.goto('/waiter');
    await expect(page).toHaveURL('/unauthorized');
  });

  test('admin cannot access chef dashboard', async ({ page }) => {
    await page.goto('/chef');
    await expect(page).toHaveURL('/unauthorized');
  });
});

test.describe('Authenticated Waiter Session', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.setItem('access_token', 'mock-jwt-token');
      sessionStorage.setItem('user', JSON.stringify({
        id: 2,
        full_name: 'Test Waiter',
        email: 'waiter@test.hu',
        role: 'waiter',
      }));
    });
  });

  test('waiter can access waiter dashboard', async ({ page }) => {
    // Mock API calls
    await page.route('**/api/tables', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });
    await page.route('**/api/orders**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });
    await page.route('**/api/menu', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });

    await page.goto('/waiter');
    await expect(page).toHaveURL('/waiter');
  });

  test('waiter cannot access admin dashboard', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL('/unauthorized');
  });
});
