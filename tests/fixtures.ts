import { test as base, expect } from '@playwright/test';
import { loginUser, logoutUser, isUserLoggedIn } from './e2e.utils';

type TestFixtures = {
  authenticatedPage: void;
  apiWithAuth: void;
};

/**
 * Custom test fixture that automatically logs in before each test
 */
export const test = base.extend<TestFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Setup - login before test
    await loginUser(page, 'test@example.com', 'password123');

    // Verify logged in
    const loggedIn = await isUserLoggedIn(page);
    expect(loggedIn).toBeTruthy();

    // Run test
    await use();

    // Teardown - logout after test (optional)
    try {
      if (await isUserLoggedIn(page)) {
        await logoutUser(page);
      }
    } catch {
      // Ignore logout errors
    }
  },

  apiWithAuth: async ({ request }, use) => {
    const baseURL = process.env.API_URL || 'http://localhost:3001';
    
    // Setup - authenticate
    const loginResponse = await request.post(`${baseURL}/api/auth/login`, {
      data: {
        email: 'test@example.com',
        password: 'password123',
      },
      failOnStatusCode: false,
    });

    let authHeaders = {};
    if (loginResponse.ok()) {
      const data = await loginResponse.json();
      authHeaders = {
        Authorization: `Bearer ${data.token}`,
      };
    }

    // Add auth header to request context
    const requestWithAuth = {
      ...request,
      get: (url: string, options?: any) =>
        request.get(url, { ...options, headers: { ...authHeaders, ...options?.headers } }),
      post: (url: string, options?: any) =>
        request.post(url, { ...options, headers: { ...authHeaders, ...options?.headers } }),
      put: (url: string, options?: any) =>
        request.put(url, { ...options, headers: { ...authHeaders, ...options?.headers } }),
      delete: (url: string, options?: any) =>
        request.delete(url, { ...options, headers: { ...authHeaders, ...options?.headers } }),
      patch: (url: string, options?: any) =>
        request.patch(url, { ...options, headers: { ...authHeaders, ...options?.headers } }),
    };

    // Run test
    await use();
  },
});

export { expect };
