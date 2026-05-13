process.env.NODE_ENV = "test";
process.env.DB_NAME = "data/test.sqlite";
process.env.ACCESS_TOKEN_SECRET = "test_access_secret";
process.env.REFRESH_TOKEN_SECRET = "test_refresh_secret";
process.env.APP_BASE_URL = "http://localhost:3000";

const db = require("../helpers/db.helper").default;

beforeEach(async () => {
  if (db.tasks) {
    await db.tasks.nativeDelete({});
  }
  if (db.users) {
    await db.users.nativeDelete({});
  }
});

afterAll(async () => {
  if (db.orm) {
    await db.orm.close(true);
  }
});
