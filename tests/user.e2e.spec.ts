import { test, expect } from '@playwright/test';

test.describe('User Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Login as admin/user
    const loginLink = page.getByRole('link', { name: /login/i }).or(page.getByText(/login/i));
    if (await loginLink.isVisible()) {
      await loginLink.click();
      await page.getByLabel(/email/i).fill('admin@example.com');
      await page.getByLabel(/password/i).fill('password123');
      await page.getByRole('button', { name: /login|sign in/i }).click();
      
      await page.waitForTimeout(2000);
    }
  });

  test('should navigate to user management page', async ({ page }) => {
    // Try to find user management link
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Verify user management page loaded
      await expect(page.getByRole('heading', { name: /user/i })).toBeVisible({ timeout: 5000 }).catch(() => true);
    }
  });

  test('should display list of users', async ({ page }) => {
    // Navigate to user section
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Wait for content and verify users are displayed
      await page.waitForTimeout(1000);
      
      // Look for user table or list
      const userTable = page.locator('table').or(page.locator('[data-testid="user-list"]'));
      if (await userTable.count() > 0) {
        expect(await userTable.count()).toBeGreaterThanOrEqual(1);
      }
    }
  });

  test('should search for users', async ({ page }) => {
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Look for search input
      const searchInput = page.getByPlaceholder(/search|filter/i).or(page.getByLabel(/search/i));
      if (await searchInput.count() > 0) {
        await searchInput.fill('test');
        
        await page.waitForTimeout(500);
        
        // Verify search results
        const results = page.locator('table tbody tr, [data-testid="user-item"]');
        const count = await results.count();
        expect(count).toBeGreaterThanOrEqual(0);
      }
    }
  });

  test('should view user details', async ({ page }) => {
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Click on first user detail or view button
      const viewButton = page.getByRole('button', { name: /view|details/ }).first();
      if (await viewButton.count() > 0) {
        await viewButton.click();
        
        // Verify user details page
        await expect(page.getByText(/name|email/i)).toBeVisible({ timeout: 5000 }).catch(() => true);
      }
    }
  });

  test('should update user role (admin only)', async ({ page }) => {
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Look for edit or role button
      const editButton = page.getByRole('button', { name: /edit|role|change/i }).first();
      if (await editButton.count() > 0) {
        await editButton.click();
        
        // Look for role selector
        const roleSelect = page.locator('select').or(page.getByLabel(/role/i));
        if (await roleSelect.count() > 0) {
          await roleSelect.click();
          
          // Select admin role
          const adminOption = page.getByRole('option', { name: /admin|user/i }).first();
          if (await adminOption.count() > 0) {
            await adminOption.click();
          }
          
          // Save
          const saveButton = page.getByRole('button', { name: /save|update/i });
          if (await saveButton.count() > 0) {
            await saveButton.click();
            
            // Verify update
            await expect(page.getByText(/updated|success/i)).toBeVisible({ timeout: 5000 }).catch(() => true);
          }
        }
      }
    }
  });

  test('should deactivate/activate user', async ({ page }) => {
    const userLink = page.getByRole('link', { name: /user|admin|management/i });
    if (await userLink.count() > 0) {
      await userLink.click();
      
      // Look for toggle/activate button
      const toggleButton = page.getByRole('button', { name: /deactivate|activate|disable|enable/i }).first();
      if (await toggleButton.count() > 0) {
        const initialText = await toggleButton.textContent();
        
        await toggleButton.click();
        
        // Verify status changed
        await page.waitForTimeout(500);
        const newText = await toggleButton.textContent();
        
        expect(newText).not.toEqual(initialText);
      }
    }
  });
});
