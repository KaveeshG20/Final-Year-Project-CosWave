/**
 * Parse JSON string fields in a record back to JS objects/arrays.
 */
function parseJson(record, fields) {
  if (!record) return record;
  const result = { ...record };
  for (const field of fields) {
    if (typeof result[field] === 'string') {
      try { result[field] = JSON.parse(result[field]); } catch { /* keep as string */ }
    }
  }
  return result;
}

module.exports = { parseJson };
