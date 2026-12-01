import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFoodNutritionDetails1793000004000
  implements MigrationInterface
{
  name = "AddFoodNutritionDetails1793000004000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "food_intakes"
      ADD COLUMN IF NOT EXISTS "food_item_id" character varying(80),
      ADD COLUMN IF NOT EXISTS "quantity" numeric(8,2),
      ADD COLUMN IF NOT EXISTS "unit" character varying(20),
      ADD COLUMN IF NOT EXISTS "total_grams" numeric(8,2),
      ADD COLUMN IF NOT EXISTS "nutrition_source" character varying(160),
      ADD COLUMN IF NOT EXISTS "is_estimated" boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS "consumed_time" character varying(5)
    `);

    await queryRunner.query(`
      UPDATE "food_intakes"
      SET "meal_type" = 'other'
      WHERE "meal_type" = 'snack'
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'CHK_food_intakes_quantity'
        ) THEN
          ALTER TABLE "food_intakes"
          ADD CONSTRAINT "CHK_food_intakes_quantity"
          CHECK ("quantity" IS NULL OR ("quantity" > 0 AND "quantity" <= 100000));
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'CHK_food_intakes_total_grams'
        ) THEN
          ALTER TABLE "food_intakes"
          ADD CONSTRAINT "CHK_food_intakes_total_grams"
          CHECK ("total_grams" IS NULL OR ("total_grams" > 0 AND "total_grams" <= 1000000));
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "food_intakes"
      DROP CONSTRAINT IF EXISTS "CHK_food_intakes_total_grams",
      DROP CONSTRAINT IF EXISTS "CHK_food_intakes_quantity"
    `);

    await queryRunner.query(`
      ALTER TABLE "food_intakes"
      DROP COLUMN IF EXISTS "consumed_time",
      DROP COLUMN IF EXISTS "is_estimated",
      DROP COLUMN IF EXISTS "nutrition_source",
      DROP COLUMN IF EXISTS "total_grams",
      DROP COLUMN IF EXISTS "unit",
      DROP COLUMN IF EXISTS "quantity",
      DROP COLUMN IF EXISTS "food_item_id"
    `);
  }
}
