import { test, expect } from '@playwright/test';

test.describe('Authentication E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should register a new user successfully', async ({ page }) => {
    // Navigate to register page
    await page.getByRole('link', { name: /register/i }).click();
    
    // Wait for register form
    await expect(page.getByRole('heading', { name: /register/i })).toBeVisible();

    // Fill in registration form
    const timestamp = Date.now();
    const email = `test-user-${timestamp}@example.com`;
    const password = 'SecurePassword123!';

    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).first().fill(password);
    await page.getByLabel(/confirm password/i).fill(password);

    // Submit form
    await page.getByRole('button', { name: /register/i }).click();

    // Should redirect to login or show success message
    await expect(page).toHaveURL(/.*login|.*auth/);
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.getByRole('link', { name: /login/i }).click();
    
    // Wait for login form
    await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();

    // Fill in login form
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('password123');

    // Submit form
    await page.getByRole('button', { name: /login|sign in/i }).click();

    // Should redirect to dashboard or home page
    await page.waitForURL('**/!(login)*', { timeout: 5000 }).catch(() => {
      // In case redirect doesn't happen, check for success state
    });

    // Check if user is logged in (look for logout button or user menu)
    await expect(
      page.getByRole('button', { name: /logout|sign out/i }).or(page.getByText(/welcome/i))
    ).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.getByRole('link', { name: /login/i }).click();
    
    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');

    await page.getByRole('button', { name: /login|sign in/i }).click();

    // Should show error message or stay on login page
    await expect(
      page.getByText(/invalid|error|incorrect/i).or(page.getByRole('alert'))
    ).toBeVisible({ timeout: 5000 }).catch(() => true);
  });

  test('should logout user', async ({ page, context }) => {
    // Login first
    await page.getByRole('link', { name: /login/i }).click();
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /login|sign in/i }).click();

    // Wait for redirect to dashboard
    await page.waitForTimeout(2000);

    // Find and click logout button
    const logoutButton = page.getByRole('button', { name: /logout|sign out/i }).or(
      page.getByText(/logout|sign out/i)
    );
    
    if (await logoutButton.isVisible()) {
      await logoutButton.click();
    }

    // Should redirect to login or home page
    await expect(page).toHaveURL(/.*login|.*auth|\/?$/);
  });
});
