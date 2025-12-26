import { Migration } from '@mikro-orm/migrations';

export class Migration20251026234603 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table \`user_entity\` (\`id\` integer not null primary key autoincrement, \`created_at\` datetime not null, \`updated_at\` datetime not null, \`email\` text not null, \`password\` text not null, \`name\` text not null);`);
    this.addSql(`create unique index \`user_entity_email_unique\` on \`user_entity\` (\`email\`);`);
  }

}
