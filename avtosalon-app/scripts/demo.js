require("dotenv").config({ quiet: true });
const db = require("../app/models");

const catalogue = [
  ["Комфорт", 2021, "Белый", "1.6 л", "МКПП", 106],
  ["Классик", 2022, "Серый", "1.6 л", "МКПП", 90],
  ["Люкс", 2023, "Чёрный", "2.0 л", "АКПП", 150],
  ["Стандарт", 2020, "Синий", "1.4 л", "МКПП", 98],
  ["Премиум", 2024, "Серебристый", "2.0 л", "АКПП", 180],
  ["Актив", 2022, "Красный", "1.8 л", "АКПП", 122]
];

async function seed() {
  const cars = await db.sequelize.transaction(async (transaction) => {
    const [category] = await db.category.findOrCreate({
      where: { name: "Легковые автомобили" }, transaction
    });
    const cars = [];

    for (const [index, [trimLevel, carYear, color, engine, gearbox, power]] of catalogue.entries()) {
      const vin = `XTA0000000000000${index + 1}`;
      const [car] = await db.car.findOrCreate({
        where: { vin },
        defaults: { trimLevel, carYear, color, engine, gearbox, power, categoryId: category.id },
        transaction
      });
      cars.push({ id: car.id, vin: car.vin });
    }

    const [pricelist] = await db.pricelist.findOrCreate({
      where: { plDate: "2026-01-15" },
      defaults: { approvedBy: "Учебный автосалон" },
      transaction
    });
    await db.pricelistItem.findOrCreate({
      where: { pricelistId: pricelist.id, carId: cars[0].id },
      defaults: { price: "1250000.00" },
      transaction
    });

    return cars;
  });

  console.table(cars);
}

seed()
  .catch((err) => {
    console.error("Не удалось загрузить учебные данные:", err.message);
    process.exitCode = 1;
  })
  .finally(() => db.sequelize.close());
