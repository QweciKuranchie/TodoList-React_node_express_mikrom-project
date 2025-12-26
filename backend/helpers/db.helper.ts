import { MikroORM } from "@mikro-orm/core";
import { TaskEntity } from "../entities/task.entity";
import { UserEntity } from "../entities/user.entity";
import mikroOrmConfig from "../mikro-orm.config";
import { IDatabase } from "../types/db";

function initApp(opts: { runMigrations?: boolean } = { runMigrations: true }) {
  const db = {} as IDatabase;
  db.orm = MikroORM.initSync(mikroOrmConfig);
  db.em = db.orm.em;
  db.tasks = db.orm.em.getRepository(TaskEntity);
  db.users = db.orm.em.getRepository(UserEntity);

  // run migrations automatically in non-production when requested
  if (opts.runMigrations && process.env.NODE_ENV !== "production") {
    const migrator = db.orm.getMigrator();
    migrator.up();
  }

  return db;
}

const dataBaseConfig = initApp();
export default dataBaseConfig;
