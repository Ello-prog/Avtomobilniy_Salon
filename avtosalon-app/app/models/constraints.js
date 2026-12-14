async function addCheck(sequelize, table, name, expression) {
  await sequelize.query(`
    DO $$ BEGIN
      ALTER TABLE ${table} ADD CONSTRAINT ${name} CHECK (${expression});
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;
  `);
}

async function apply(sequelize) {
  await addCheck(sequelize, "cars", "cars_year_check", "car_year >= 1900");
  await addCheck(sequelize, "cars", "cars_power_check", "power BETWEEN 1 AND 2000");
  await addCheck(sequelize, "sales", "sales_deadline_check", "pay_deadline >= sale_date");
  await addCheck(sequelize, "sales", "sales_pay_check",
    "pay_date IS NULL OR (pay_date >= sale_date AND pay_date <= pay_deadline)");
  await addCheck(sequelize, "sales", "sales_issue_check",
    "issue_date IS NULL OR (pay_date IS NOT NULL AND issue_date >= pay_date)");
  await addCheck(sequelize, "sales", "sales_cancel_check",
    "NOT cancelled OR (pay_date IS NULL AND issue_date IS NULL)");
  await addCheck(sequelize, "pricelist_items", "pricelist_items_price_check", "price > 0");

  await sequelize.query(`
    CREATE OR REPLACE FUNCTION sale_item_check() RETURNS trigger AS $$
    DECLARE
      price_list integer;
      is_cancelled boolean;
      other_sales integer;
    BEGIN
      SELECT pricelist_id, cancelled INTO price_list, is_cancelled
      FROM sales WHERE id = NEW.sale_id;

      IF NOT EXISTS (
        SELECT 1 FROM pricelist_items
        WHERE pricelist_id = price_list AND car_id = NEW.car_id
      ) THEN
        RAISE EXCEPTION 'Автомобиль % отсутствует в прайс-листе продажи %', NEW.car_id, NEW.sale_id;
      END IF;

      SELECT count(*) INTO other_sales
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      WHERE si.car_id = NEW.car_id AND NOT s.cancelled AND si.sale_id <> NEW.sale_id;

      IF other_sales > 0 AND NOT is_cancelled THEN
        RAISE EXCEPTION 'Автомобиль % уже входит в другую неаннулированную продажу', NEW.car_id;
      END IF;

      RETURN NEW;
    END $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS sale_item_check_trg ON sale_items;
    CREATE TRIGGER sale_item_check_trg
    BEFORE INSERT OR UPDATE ON sale_items
    FOR EACH ROW EXECUTE FUNCTION sale_item_check();
  `);
}

module.exports = { apply };
