import { Migration } from '@mikro-orm/migrations';

export class Migration20260207120000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table \`user_entity\` add column \`role\` text not null default 'USER';`);
  }

}
