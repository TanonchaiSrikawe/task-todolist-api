import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1779371818735 implements MigrationInterface {
  name = 'Init1779371818735';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`task_users\` (\`task_user_id\` int NOT NULL AUTO_INCREMENT, \`task_user_name\` varchar(100) NOT NULL, \`task_user_email\` varchar(150) NOT NULL, \`task_user_password\` varchar(100) NOT NULL, \`task_user_create_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP, \`task_user_active\` tinyint(1) NOT NULL DEFAULT '1', PRIMARY KEY (\`task_user_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`task_item_sub_assignee\` (\`task_sub_assignee_id\` int NOT NULL AUTO_INCREMENT, \`task_item_sub_id\` int NOT NULL, \`task_user_id\` int NOT NULL, UNIQUE INDEX \`IDX_b68b458ff5597aef13bce5690e\` (\`task_item_sub_id\`, \`task_user_id\`), PRIMARY KEY (\`task_sub_assignee_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`task_item_member\` (\`task_member_id\` int NOT NULL AUTO_INCREMENT, \`task_item_id\` int NOT NULL, \`task_user_id\` int NOT NULL, \`task_member_role\` enum ('owner', 'editor', 'viewer') NOT NULL DEFAULT 'owner', UNIQUE INDEX \`IDX_03b4dd9d7a5eae1bf4a7dee251\` (\`task_item_id\`, \`task_user_id\`, \`task_member_role\`), PRIMARY KEY (\`task_member_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`task_status\` (\`task_status_id\` int NOT NULL AUTO_INCREMENT, \`task_status_title\` varchar(50) NOT NULL, \`task_status_order\` int NULL, PRIMARY KEY (\`task_status_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(`
        INSERT INTO \`task_status\` (\`task_status_title\`, \`task_status_order\`) 
        VALUES 
            ('todo', 1),
            ('in_progress', 2),
            ('done', 3)
    `);
    await queryRunner.query(
      `CREATE TABLE \`task_item_sub\` (\`task_item_sub_id\` int NOT NULL AUTO_INCREMENT, \`task_item_id\` int NOT NULL, \`task_status_id\` int NOT NULL, \`task_item_sub_title\` varchar(255) NOT NULL, \`task_item_sub_detail\` text NULL, \`task_item_sub_tag\` varchar(150) NULL, \`task_item_sub_due_date\` datetime NULL, PRIMARY KEY (\`task_item_sub_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`task_item\` (\`task_item_id\` int NOT NULL AUTO_INCREMENT, \`task_item_title\` varchar(255) NOT NULL, \`task_item_detail\` text NULL, \`task_item_status\` enum ('todo', 'in_progress', 'done') NOT NULL DEFAULT 'todo', \`task_item_start_date\` datetime NULL, \`task_item_end_date\` datetime NULL, \`task_item_close_date\` datetime NULL, \`task_item_create_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (\`task_item_id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`task_item\``);
    await queryRunner.query(`DROP TABLE \`task_item_sub\``);
    await queryRunner.query(`DROP TABLE \`task_status\``);
    await queryRunner.query(`DROP INDEX \`IDX_03b4dd9d7a5eae1bf4a7dee251\` ON \`task_item_member\``);
    await queryRunner.query(`DROP TABLE \`task_item_member\``);
    await queryRunner.query(`DROP INDEX \`IDX_b68b458ff5597aef13bce5690e\` ON \`task_item_sub_assignee\``);
    await queryRunner.query(`DROP TABLE \`task_item_sub_assignee\``);
    await queryRunner.query(`DROP TABLE \`task_users\``);
  }
}
