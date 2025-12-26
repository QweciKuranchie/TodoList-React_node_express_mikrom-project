import { Migration } from '@mikro-orm/migrations';

export class Migration20251026210620 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table \`task_entity\` (\`id\` integer not null primary key autoincrement, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`name\` text not null, \`description\` text not null, \`done\` integer not null default false);`);
    this.addSql(`create unique index \`task_entity_name_unique\` on \`task_entity\` (\`name\`);`);
  }

}
