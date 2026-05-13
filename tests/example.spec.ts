import { test, expect } from '@playwright/test';
import { loginUser, createTodo } from './e2e.utils';

/**
 * Example E2E Tests
 * These demonstrate common patterns and can be run as templates
 */

test.describe('Example E2E Tests', () => {
  test('should load homepage', async ({ page }) => {
    await page.goto('/');

    // Page should load without errors
    await expect(page).not.toHaveTitle(/error/i);
  });

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/');

    const loginLink = page.getByRole('link', { name: /login/i }).or(page.getByText(/login/i));
    if (await loginLink.count() > 0) {
      await loginLink.click();

      await expect(page.getByLabel(/email/i)).toBeVisible();
    }
  });

  test('example: user can login and create todo', async ({ page }) => {
    // Login using utility
    await loginUser(page, 'test@example.com', 'password123');

    // Create a todo using utility
    const todoTitle = `Example Todo ${Date.now()}`;
    await createTodo(page, todoTitle, 'This is an example');

    // Verify todo was created
    await expect(page.getByText(todoTitle)).toBeVisible({ timeout: 5000 });
  });

  test('example: API call to get tasks', async ({ request }) => {
    const baseURL = process.env.API_URL || 'http://localhost:3001';

    // Login to get token
    const loginResponse = await request.post(`${baseURL}/api/auth/login`, {
      data: {
        email: 'test@example.com',
        password: 'password123',
      },
      failOnStatusCode: false,
    });

    if (loginResponse.ok()) {
      const loginData = await loginResponse.json();
      const token = loginData.token;

      // Get tasks with auth
      const tasksResponse = await request.get(`${baseURL}/api/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      expect(tasksResponse.ok()).toBeTruthy();

      const tasks = await tasksResponse.json();
      expect(Array.isArray(tasks) || Array.isArray(tasks.data)).toBeTruthy();
    }
  });

  test('example: test with error handling', async ({ page }) => {
    await page.goto('/');

    // Use try-catch for optional elements
    try {
      const optionalButton = page.getByRole('button', { name: /special/i });
      if (await optionalButton.count() > 0) {
        await optionalButton.click();
      }
    } catch {
      // Element not found, continue
    }

    // Always verify page is still functional
    await expect(page).not.toHaveTitle(/error/i);
  });
});
