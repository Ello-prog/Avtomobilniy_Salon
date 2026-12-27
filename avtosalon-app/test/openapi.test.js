const assert = require("node:assert/strict");
const test = require("node:test");
const SwaggerParser = require("@apidevtools/swagger-parser");
const spec = require("../app/docs/openapi");
const app = require("../server");
const resources = require("../app/routes/resources");
const { readPagination } = require("../app/controllers/pagination");

test("спецификация соответствует OpenAPI 3.0", async () => {
  await SwaggerParser.validate(structuredClone(spec));
});

test("спецификация охватывает все маршруты JSON API", () => {
  const documented = new Set();
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const method of Object.keys(methods).filter((key) => key !== "parameters")) {
      documented.add(`${method} ${path}`);
    }
  }

  const registered = new Set();
  function addRoute(route, prefix = "") {
    const path = route.path === "/" && prefix ? prefix : prefix + route.path;
    for (const method of Object.keys(route.methods)) {
      registered.add(`${method} ${path.replace(/:(\w+)/g, "{$1}")}`);
    }
  }

  for (const layer of app.router.stack) {
    if (layer.route) addRoute(layer.route);
    else if (Array.isArray(layer.handle.stack)) {
      const paths = resources.map(({ path }) => `/api/${path}`);
      const prefix = paths.find((path) => layer.match(path));
      if (!prefix) continue;
      for (const child of layer.handle.stack) addRoute(child.route, prefix);
    }
  }

  assert.deepEqual(documented, registered);
});

test("параметры страниц принимают целые числа и отклоняют ошибочные значения", () => {
  assert.deepEqual(readPagination({}), [1, 10]);
  assert.deepEqual(readPagination({ page: "2", size: "5" }), [2, 5]);
  for (const query of [{ page: "0" }, { size: "101" }, { page: "1.5" }, { size: ["5", "10"] }]) {
    assert.throws(() => readPagination(query));
  }
});
