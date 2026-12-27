const pageParameters = [
  { name: "page", in: "query", description: "Номер страницы", schema: { type: "integer", minimum: 1, default: 1 } },
  { name: "size", in: "query", description: "Размер страницы", schema: { type: "integer", minimum: 1, maximum: 100, default: 10 } }
];

function readPagination(query) {
  return pageParameters.map(({ name, schema }) => {
    const raw = query[name];
    if (raw === undefined) return schema.default;

    const value = Number(raw);
    if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(value) ||
        value < schema.minimum || value > (schema.maximum ?? Number.MAX_SAFE_INTEGER)) {
      throw new Error(`${name} must be a positive integer${schema.maximum ? ` up to ${schema.maximum}` : ""}`);
    }

    return value;
  });
}

module.exports = { pageParameters, readPagination };
