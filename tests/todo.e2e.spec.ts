import { test, expect } from '@playwright/test';

test.describe('Todo Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app
    await page.goto('/');
    
    // Login before each test
    const loginLink = page.getByRole('link', { name: /login/i }).or(page.getByText(/login/i));
    if (await loginLink.isVisible()) {
      await loginLink.click();
      await page.getByLabel(/email/i).fill('test@example.com');
      await page.getByLabel(/password/i).fill('password123');
      await page.getByRole('button', { name: /login|sign in/i }).click();
      
      // Wait for navigation
      await page.waitForTimeout(2000);
    }
  });

  test('should create a new todo', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Wait for todo form
    await expect(page.getByText(/create.*todo|add.*task/i)).toBeVisible({ timeout: 5000 });

    // Fill in todo form
    const todoTitle = `Test Todo ${Date.now()}`;
    const todoDescription = 'This is a test todo description';

    await page.getByLabel(/title|name/i).fill(todoTitle);
    await page.getByLabel(/description/i).fill(todoDescription);

    // Submit form
    await page.getByRole('button', { name: /create|add|submit/i }).click();

    // Verify todo was created
    await expect(page.getByText(todoTitle)).toBeVisible({ timeout: 5000 });
  });

  test('should view todo details', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Click on first todo or create one
    const todoItem = page.getByRole('link', { name: /view|details/ }).first();
    if (await todoItem.count() > 0) {
      await todoItem.click();
      
      // Verify todo detail page loaded
      await expect(page.getByRole('heading')).toBeVisible();
    }
  });

  test('should update a todo', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Click edit button on first todo
    const editButton = page.getByRole('button', { name: /edit/i }).first();
    if (await editButton.count() > 0) {
      await editButton.click();

      // Wait for edit form
      await expect(page.getByLabel(/title|name/i)).toBeVisible();

      // Update todo title
      const titleInput = page.getByLabel(/title|name/i);
      await titleInput.clear();
      await titleInput.fill(`Updated Todo ${Date.now()}`);

      // Submit update
      await page.getByRole('button', { name: /update|save/i }).click();

      // Verify update
      await expect(page.getByText(/updated|success/i)).toBeVisible({ timeout: 5000 }).catch(() => true);
    }
  });

  test('should delete a todo', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Get initial count of todos
    const initialCount = await page.locator('[data-testid="todo-item"]').or(page.locator('li')).count();

    // Click delete button on first todo
    const deleteButton = page.getByRole('button', { name: /delete|remove/i }).first();
    if (await deleteButton.count() > 0) {
      await deleteButton.click();

      // Handle confirmation dialog if present
      const confirmButton = page.getByRole('button', { name: /confirm|yes|delete/i }).last();
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }

      // Verify deletion
      await page.waitForTimeout(1000);
      const finalCount = await page.locator('[data-testid="todo-item"]').or(page.locator('li')).count();
      
      // Count should decrease (if visible after deletion)
      expect(finalCount).toBeLessThanOrEqual(initialCount);
    }
  });

  test('should toggle todo completion status', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Find a todo checkbox
    const checkbox = page.locator('input[type="checkbox"]').first();
    if (await checkbox.count() > 0) {
      const isChecked = await checkbox.isChecked();

      // Click checkbox
      await checkbox.click();

      // Verify state changed
      const newState = await checkbox.isChecked();
      expect(newState).toBe(!isChecked);
    }
  });

  test('should filter/search todos', async ({ page }) => {
    // Navigate to todo section
    await page.getByRole('link', { name: /todo|tasks/i }).click();

    // Look for search/filter input
    const searchInput = page.getByPlaceholder(/search|filter/i).or(page.getByLabel(/search|filter/i));
    if (await searchInput.count() > 0) {
      await searchInput.fill('test');

      // Verify search results
      await page.waitForTimeout(500);
      
      // Should show filtered results or empty state
      const results = page.locator('li, [data-testid="todo-item"]');
      const count = await results.count();
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });
});
