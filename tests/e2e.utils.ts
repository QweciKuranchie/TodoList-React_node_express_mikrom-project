import { Page, APIRequestContext, expect } from '@playwright/test';

/**
 * Login utility function for E2E tests
 */
export async function loginUser(
  page: Page,
  email: string = 'test@example.com',
  password: string = 'password123'
) {
  await page.goto('/');
  
  const loginLink = page.getByRole('link', { name: /login/i }).or(page.getByText(/login/i));
  
  if (await loginLink.isVisible()) {
    await loginLink.click();
  }

  await expect(page.getByLabel(/email/i)).toBeVisible();
  
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  
  await page.getByRole('button', { name: /login|sign in/i }).click();
  
  // Wait for redirect or success indicator
  await page.waitForTimeout(2000);
}

/**
 * Logout utility function for E2E tests
 */
export async function logoutUser(page: Page) {
  const logoutButton = page.getByRole('button', { name: /logout|sign out/i }).or(
    page.getByText(/logout|sign out/i)
  );
  
  if (await logoutButton.isVisible()) {
    await logoutButton.click();
  }

  await expect(page).toHaveURL(/.*login|.*auth|\/?$/);
}

/**
 * Register utility function for E2E tests
 */
export async function registerUser(
  page: Page,
  email: string,
  password: string = 'SecurePassword123!',
  fullName: string = 'Test User'
) {
  await page.goto('/');
  
  const registerLink = page.getByRole('link', { name: /register/i });
  if (await registerLink.isVisible()) {
    await registerLink.click();
  }

  await expect(page.getByLabel(/email/i)).toBeVisible();

  await page.getByLabel(/email/i).fill(email);
  
  const fullNameInput = page.getByLabel(/full name|name/i);
  if (await fullNameInput.count() > 0) {
    await fullNameInput.fill(fullName);
  }

  await page.getByLabel(/password/i).first().fill(password);
  await page.getByLabel(/confirm password/i).fill(password);

  await page.getByRole('button', { name: /register/i }).click();

  // Wait for success/redirect
  await page.waitForTimeout(2000);
}

/**
 * Create todo utility function
 */
export async function createTodo(
  page: Page,
  title: string,
  description: string = ''
) {
  const todoLink = page.getByRole('link', { name: /todo|tasks/i });
  if (await todoLink.isVisible()) {
    await todoLink.click();
  }

  await expect(page.getByLabel(/title|name/i)).toBeVisible({ timeout: 5000 });

  await page.getByLabel(/title|name/i).fill(title);

  if (description) {
    const descInput = page.getByLabel(/description/i);
    if (await descInput.count() > 0) {
      await descInput.fill(description);
    }
  }

  await page.getByRole('button', { name: /create|add|submit/i }).click();

  // Wait for success/redirect
  await page.waitForTimeout(1000);
}

/**
 * API login utility function
 */
export async function loginViaAPI(
  request: APIRequestContext,
  baseURL: string,
  email: string = 'test@example.com',
  password: string = 'password123'
) {
  const response = await request.post(`${baseURL}/api/auth/login`, {
    data: {
      email,
      password,
    },
    failOnStatusCode: false,
  });

  if (!response.ok()) {
    throw new Error(`Failed to login: ${response.status()}`);
  }

  const data = await response.json();
  return {
    token: data.token,
    user: data.user,
  };
}

/**
 * Create todo via API
 */
export async function createTodoViaAPI(
  request: APIRequestContext,
  baseURL: string,
  token: string,
  todoData: {
    title: string;
    description?: string;
    status?: string;
  }
) {
  const response = await request.post(`${baseURL}/api/tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: todoData,
    failOnStatusCode: false,
  });

  if (!response.ok()) {
    throw new Error(`Failed to create todo: ${response.status()}`);
  }

  return await response.json();
}

/**
 * Wait for page to be fully loaded
 */
export async function waitForPageLoad(page: Page, timeout: number = 5000) {
  try {
    await page.waitForLoadState('networkidle', { timeout });
  } catch {
    // Page might not have networkidle state, continue anyway
  }
}

/**
 * Check if user is logged in
 */
export async function isUserLoggedIn(page: Page): Promise<boolean> {
  const logoutButton = page.getByRole('button', { name: /logout|sign out/i });
  const userMenu = page.getByText(/welcome|profile/i);

  return (await logoutButton.isVisible()) || (await userMenu.isVisible());
}

/**
 * Navigate to section by name
 */
export async function navigateToSection(page: Page, sectionName: string) {
  const link = page.getByRole('link', { name: new RegExp(sectionName, 'i') });
  
  if (await link.isVisible()) {
    await link.click();
    await page.waitForTimeout(500);
  }
}

/**
 * Take screenshot on failure (meant to be called in test.afterEach)
 */
export async function takeScreenshotOnFailure(page: Page, testName: string, testFailed: boolean) {
  if (testFailed && page.context().browser()) {
    await page.screenshot({
      path: `./tests/screenshots/${testName}-failed.png`,
    });
  }
}
