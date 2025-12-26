import { defineConfig } from "@mikro-orm/sqlite";
import { TaskEntity } from "./entities/task.entity";
import { UserEntity } from "./entities/user.entity";
import { Migrator } from "@mikro-orm/migrations";
import path from "node:path";

export default defineConfig({
  // use a local SQLite file inside ./data
  dbName: path.resolve(__dirname, "./data/dev.sqlite"),
  allowGlobalContext: true,
  entities: [TaskEntity, UserEntity],
  debug: true,
  migrations: {
    path: path.resolve(__dirname, "./migrations"),
    pathTs: "./migrations",
  },
  extensions: [Migrator],
});