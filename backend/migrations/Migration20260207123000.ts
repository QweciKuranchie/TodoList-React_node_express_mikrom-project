import { Migration } from '@mikro-orm/migrations';

export class Migration20260207123000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table \`user_entity\` add column \`refresh_token_hash\` text null;`);
    this.addSql(`alter table \`user_entity\` add column \`refresh_token_expires_at\` datetime null;`);
  }

}
