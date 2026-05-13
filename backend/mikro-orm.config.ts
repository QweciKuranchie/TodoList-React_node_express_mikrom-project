import { defineConfig } from "@mikro-orm/sqlite";
import { TaskEntity } from "./entities/task.entity";
import { UserEntity } from "./entities/user.entity";
import { Migrator } from "@mikro-orm/migrations";
import path from "node:path";

const dbNameEnv = process.env.DB_NAME;
const defaultDbPath = path.resolve(__dirname, "./data/dev.sqlite");
const dbName = dbNameEnv
  ? path.isAbsolute(dbNameEnv)
    ? dbNameEnv
    : path.resolve(process.cwd(), dbNameEnv)
  : defaultDbPath;

export default defineConfig({
  // use a local SQLite file inside ./data (override via DB_NAME for tests)
  dbName,
  allowGlobalContext: true,
  entities: [TaskEntity, UserEntity],
  debug: true,
  migrations: {
    path: path.resolve(__dirname, "./migrations"),
    pathTs: "./migrations",
  },
  extensions: [Migrator],
});
