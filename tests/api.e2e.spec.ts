import { test, expect } from '@playwright/test';

test.describe('API Integration E2E', () => {
  const baseURL = process.env.API_URL || 'http://localhost:3001';
  let authToken: string;
  let userId: string;

  test.beforeEach(async ({ request }) => {
    // Authenticate to get token
    const loginResponse = await request.post(`${baseURL}/api/auth/login`, {
      data: {
        email: 'test@example.com',
        password: 'password123',
      },
      failOnStatusCode: false,
    });

    if (loginResponse.ok()) {
      const data = await loginResponse.json();
      authToken = data.token;
      userId = data.user?.id;
    }
  });

  test('should authenticate user via API', async ({ request }) => {
    const response = await request.post(`${baseURL}/api/auth/login`, {
      data: {
        email: 'test@example.com',
        password: 'password123',
      },
    });

    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.token).toBeTruthy();
    expect(data.user).toBeTruthy();
  });

  test('should return 401 for invalid credentials', async ({ request }) => {
    const response = await request.post(`${baseURL}/api/auth/login`, {
      data: {
        email: 'invalid@example.com',
        password: 'wrongpassword',
      },
      failOnStatusCode: false,
    });

    expect(response.status()).toBe(401);
  });

  test('should create a task via API', async ({ request }) => {
    if (!authToken) {
      test.skip();
    }

    const response = await request.post(`${baseURL}/api/tasks`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        title: `API Test Task ${Date.now()}`,
        description: 'Created via API',
        status: 'TODO',
      },
    });

    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.title).toBeTruthy();
  });

  test('should get all tasks for user', async ({ request }) => {
    if (!authToken) {
      test.skip();
    }

    const response = await request.get(`${baseURL}/api/tasks`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(Array.isArray(data) || Array.isArray(data.data)).toBeTruthy();
  });

  test('should update a task via API', async ({ request }) => {
    if (!authToken || !userId) {
      test.skip();
    }

    // First create a task
    const createResponse = await request.post(`${baseURL}/api/tasks`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        title: `Task to Update ${Date.now()}`,
        description: 'Original description',
        status: 'TODO',
      },
      failOnStatusCode: false,
    });

    if (!createResponse.ok()) {
      test.skip();
    }

    const task = await createResponse.json();
    const taskId = task.id;

    // Update the task
    const updateResponse = await request.put(`${baseURL}/api/tasks/${taskId}`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        title: `Updated Task Title`,
        status: 'IN_PROGRESS',
      },
    });

    expect(updateResponse.ok()).toBeTruthy();
  });

  test('should delete a task via API', async ({ request }) => {
    if (!authToken) {
      test.skip();
    }

    // First create a task
    const createResponse = await request.post(`${baseURL}/api/tasks`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        title: `Task to Delete ${Date.now()}`,
        description: 'To be deleted',
        status: 'TODO',
      },
      failOnStatusCode: false,
    });

    if (!createResponse.ok()) {
      test.skip();
    }

    const task = await createResponse.json();
    const taskId = task.id;

    // Delete the task
    const deleteResponse = await request.delete(`${baseURL}/api/tasks/${taskId}`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      failOnStatusCode: false,
    });

    expect(deleteResponse.status()).toBeGreaterThanOrEqual(200);
    expect(deleteResponse.status()).toBeLessThan(300);
  });

  test('should get user profile via API', async ({ request }) => {
    if (!authToken) {
      test.skip();
    }

    const response = await request.get(`${baseURL}/api/users/profile`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      failOnStatusCode: false,
    });

    if (response.ok()) {
      const data = await response.json();
      expect(data.email).toBeTruthy();
    } else {
      // Alternative endpoint
      const altResponse = await request.get(`${baseURL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        failOnStatusCode: false,
      });
      
      expect(altResponse.ok()).toBeTruthy();
    }
  });

  test('should return 401 without valid token', async ({ request }) => {
    const response = await request.get(`${baseURL}/api/tasks`, {
      headers: {
        Authorization: 'Bearer invalid-token',
      },
      failOnStatusCode: false,
    });

    expect(response.status()).toBe(401);
  });
});
