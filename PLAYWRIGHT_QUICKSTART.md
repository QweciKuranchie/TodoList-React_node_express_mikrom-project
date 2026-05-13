# Quick Start Guide - Playwright E2E Testing

## 🚀 Getting Started in 5 Minutes

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Run Tests
```bash
# Run all tests
pnpm test

# Or try specific test suites
pnpm test:auth          # Authentication tests
pnpm test:todos         # Todo management tests
pnpm test:api           # API integration tests
pnpm test:users         # User management tests
```

### 3. View Results
```bash
# After tests complete, view the HTML report
pnpm test:report
```

## 📺 See Tests Running Live

```bash
# Run tests in headed mode (see browser window)
pnpm test:headed

# Or debug mode (step through each action)
pnpm test:debug
```

## 🧪 Test Different Browsers

```bash
pnpm test:chromium    # Google Chrome
pnpm test:firefox     # Mozilla Firefox
pnpm test:webkit      # Safari
```

## 📝 Run Specific Test

```bash
# Run tests matching a pattern
pnpm exec playwright test -g "should create"

# Run single file
pnpm exec playwright test tests/auth.e2e.spec.ts
```

## 🐘 Docker Requirements

Tests automatically start docker containers. Make sure:
- Docker is installed and running
- Ports 3000, 3001, 1080, 1025 are available

If ports are in use, stop them first:
```bash
docker-compose down
```

## 🔍 Common Issues

### Tests timeout or fail to connect
```bash
# Manually start containers
docker-compose up --build

# In another terminal, run tests
pnpm test
```

### Container port conflicts
```bash
# Stop all containers
docker-compose down

# Kill any processes using ports
# On Windows: netstat -ano | findstr :3000
# On Mac/Linux: lsof -i :3000
```

### Tests pass/fail inconsistently
```bash
# Rebuild containers cleanly
docker-compose down -v
docker-compose up --build
```

## 📚 What's Tested

### ✅ Authentication
- User registration
- Login with valid/invalid credentials
- Logout functionality
- Session persistence

### ✅ Todo Management
- Create, read, update, delete todos
- Toggle completion status
- Search/filter todos

### ✅ API Integration
- Login via API
- Create/update/delete tasks via API
- Authorization and error handling

### ✅ User Management
- View user list
- Search users
- Update user roles
- Active/inactive status

## 🎯 Next Steps

1. **Review Test Files**: Look at `/tests/*.e2e.spec.ts` files
2. **Read Full Guide**: See [README.md](./tests/README.md) in tests folder
3. **Use Utilities**: Use helper functions from `e2e.utils.ts`
4. **Add More Tests**: Follow patterns in existing tests
5. **CI/CD Integration**: GitHub Actions workflow is in `.github/workflows/`

## 💡 Tips

- Use `--headed` mode to debug failing tests visually
- Use `--debug` mode to step through each action interactively
- Check `playwright-report/` for detailed HTML reports after tests run
- Look for screenshots of failed tests in the report

## 🤔 Need Help?

For more information, see:
- Full guide: `tests/README.md`
- [Playwright Documentation](https://playwright.dev)
- Check test files for examples
- Look at `e2e.utils.ts` for available helper functions

---

**Happy Testing! 🎭**
