# Playwright E2E Testing Guide

This directory contains end-to-end tests for the Express project using Playwright.

## Test Files

### `auth.e2e.spec.ts`
Tests user authentication flows:
- User registration
- User login with valid credentials
- Error handling for invalid credentials
- User logout

### `todo.e2e.spec.ts`
Tests todo/task management features:
- Creating new todos
- Viewing todo details
- Updating todos
- Deleting todos
- Toggling todo completion status
- Filtering/searching todos

### `api.e2e.spec.ts`
Tests API endpoint integration:
- User authentication via API
- Creating tasks
- Fetching tasks
- Updating tasks
- Deleting tasks
- Error handling (401, etc.)

### `user.e2e.spec.ts`
Tests user management features (admin):
- Viewing user list
- Searching users
- Viewing user details
- Updating user roles
- Activating/deactivating users

### `e2e.utils.ts`
Utility functions for E2E tests:
- `loginUser()` - Login with UI
- `logoutUser()` - Logout from UI
- `registerUser()` - Register new user
- `createTodo()` - Create todo via UI
- `loginViaAPI()` - Authenticate via API
- `createTodoViaAPI()` - Create todo via API
- `isUserLoggedIn()` - Check if user is logged in
- `navigateToSection()` - Navigate to different sections
- And more utility functions

## Running Tests

### Install Dependencies
```bash
pnpm install
```

### Run All Tests
```bash
pnpm exec playwright test
```

### Run Specific Test File
```bash
pnpm exec playwright test tests/auth.e2e.spec.ts
```

### Run Tests in Debug Mode
```bash
pnpm exec playwright test --debug
```

### Run Tests in Headed Mode (see browser)
```bash
pnpm exec playwright test --headed
```

### Run Tests on Specific Browser
```bash
pnpm exec playwright test --project=chromium
# or firefox, webkit
```

### View Test Report
```bash
pnpm exec playwright show-report
```

### Run a Single Test
```bash
pnpm exec playwright test -g "should create a new todo"
```

## Configuration

The Playwright configuration is in `playwright.config.ts` with:
- **Base URL**: `http://localhost:3000` (configurable via `BASE_URL` env var)
- **Test Directory**: `./tests`
- **Reports**: HTML report in `playwright-report/`
- **Screenshots**: Captured on test failure
- **Traces**: Recorded on first retry for failed tests
- **Web Server**: Automatically starts Docker containers before tests

## Environment Variables

```bash
# Set custom base URL
BASE_URL=http://localhost:3000

# Set API base URL for API tests
API_URL=http://localhost:3001

# Enable CI mode
CI=true
```

## Docker Setup

Tests automatically start Docker containers via `docker-compose up --build` when running locally.

Services:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Maildev (Email)**: http://localhost:1080

## Test Requirements

Before running tests, ensure:

1. Docker and Docker Compose are installed
2. Ports 3000, 3001, 1080, 1025 are available
3. Valid test user account exists in the database (default: `test@example.com`)
4. Backend database is properly initialized

## Writing New E2E Tests

### Basic Test Structure
```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login or setup before each test
    await loginUser(page);
  });

  test('should do something', async ({ page }) => {
    // Navigate
    await page.goto('/');
    
    // Interact
    await page.getByRole('button', { name: /click me/i }).click();
    
    // Assert
    await expect(page.getByText(/success/i)).toBeVisible();
  });
});
```

### Using Utilities
```typescript
import { loginUser, createTodo } from './e2e.utils';

test('should create and verify todo', async ({ page }) => {
  await loginUser(page, 'test@example.com', 'password123');
  
  await createTodo(page, 'My Todo', 'Description');
  
  await expect(page.getByText('My Todo')).toBeVisible();
});
```

### API Testing
```typescript
import { loginViaAPI, createTodoViaAPI } from './e2e.utils';

test('should create todo via API', async ({ request }) => {
  const auth = await loginViaAPI(request, 'http://localhost:3001');
  
  const todo = await createTodoViaAPI(request, 'http://localhost:3001', auth.token, {
    title: 'API Todo',
    description: 'Created via API'
  });
  
  expect(todo.id).toBeTruthy();
});
```

## Best Practices

1. **Use `aria-labels` and semantic selectors**: Prefer `getByRole()` over `querySelector()`
2. **Wait for elements properly**: Use `toBeVisible()` and timeouts
3. **Keep tests independent**: Each test should be runnable alone
4. **Handle dynamic content**: Use flexible selectors for dynamic elements
5. **Reuse utilities**: Use `e2e.utils.ts` functions to avoid duplication
6. **Test user workflows**: Focus on real user journeys
7. **Mock external services**: Consider mocking third-party APIs if needed

## CI/CD Integration

For GitHub Actions, add to `.github/workflows/e2e.yml`:

```yaml
name: E2E Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm exec playwright install
      - run: pnpm exec playwright test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### Tests timeout
- Increase timeout in `playwright.config.ts`
- Check if Docker containers are running: `docker ps`
- Verify connectivity: `curl http://localhost:3000`

### Selector not found
- Use `--headed` mode to see what's happening
- Use `--debug` mode to step through
- Check page state with `page.screenshot()`

### Port conflicts
- Change ports in `docker-compose.yml`
- Update `baseURL` in `playwright.config.ts`
- Update `API_URL` env variable

### Docker issues
- Stop containers: `docker-compose down`
- Rebuild: `docker-compose up --build`
- Clear volumes: `docker-compose down -v`

## Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://playwright.dev/docs/best-practices)
- [Selectors Guide](https://playwright.dev/docs/locators)
- [CI/CD Integration](https://playwright.dev/docs/ci)
