import { Migration } from '@mikro-orm/migrations';

export class Migration20251126111723 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create unique index \`user_entity_password_unique\` on \`user_entity\` (\`password\`);`);

    this.addSql(`alter table \`task_entity\` add column \`user_id\` integer not null constraint \`task_entity_user_id_foreign\` references \`user_entity\` (\`id\`) on update cascade;`);
    this.addSql(`create index \`task_entity_user_id_index\` on \`task_entity\` (\`user_id\`);`);
  }

}
