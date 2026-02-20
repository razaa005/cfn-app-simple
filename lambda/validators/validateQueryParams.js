module.exports = function validateQueryParams(q) {
  const errors = [];
  if (!q.api_key) errors.push("Missing api_key");
  if (!q.feed) errors.push("Missing feed");
  return errors;
};
