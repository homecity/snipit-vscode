/**
 * Builds the raw plain-text URL for a snippet.
 * @param {unknown} apiUrl
 * @param {unknown} id
 * @returns {string}
 */
function buildRawUrl(apiUrl, id) {
  const base = String(apiUrl ?? '').trim().replace(/\/+$/, '');
  return `${base}/api/snippets/${encodeURIComponent(String(id ?? ''))}/raw`;
}

module.exports = { buildRawUrl };
