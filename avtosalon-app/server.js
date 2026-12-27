require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const db = require("./app/models");
const { apply } = require("./app/models/constraints");
const openapi = require("./app/docs/openapi");

const app = express();

app.use(cors({ origin: "http://localhost:8081" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ message: "Welcome to avtosalon-app application." });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/openapi.json", (_req, res) => res.json(openapi));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(null, {
  swaggerOptions: { url: "/openapi.json", docExpansion: "none", defaultModelsExpandDepth: -1 }
}));

require("./app/routes")(app);

async function start() {
  await db.sequelize.sync();
  await apply(db.sequelize);
  console.log("Synced db.");

  const port = process.env.NODE_DOCKER_PORT || 8080;
  app.listen(port, () => console.log(`Server is running on port ${port}.`));
}

if (require.main === module) {
  start().catch(async (err) => {
    console.error("Failed to start:", err.message);
    await db.sequelize.close();
    process.exitCode = 1;
  });
}

module.exports = app;
