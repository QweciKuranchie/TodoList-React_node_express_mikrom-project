import { Migration } from '@mikro-orm/migrations';

export class Migration20251107213147 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`pragma foreign_keys = off;`);
    this.addSql(`create table \`user_entity__temp_alter\` (\`id\` integer not null primary key autoincrement, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`email\` text not null, \`password\` text not null, \`name\` text null);`);
    this.addSql(`insert into \`user_entity__temp_alter\` select \`id\`, \`created_at\`, \`updated_at\`, \`email\`, \`password\`, \`name\` from \`user_entity\`;`);
    this.addSql(`drop table \`user_entity\`;`);
    this.addSql(`alter table \`user_entity__temp_alter\` rename to \`user_entity\`;`);
    this.addSql(`create unique index \`user_entity_email_unique\` on \`user_entity\` (\`email\`);`);
    this.addSql(`pragma foreign_keys = on;`);
  }

}
