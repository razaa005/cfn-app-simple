module.exports = function buildRssXml({ title, link, description, items }) {
  const safe = (s) => (s ?? "").toString();
  const escapeXml = (str) =>
    safe(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");

  const itemXml = (items || [])
    .map(
      (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid>${escapeXml(it.guid || it.link)}</guid>
      <description>${escapeXml(it.description || "")}</description>
      <pubDate>${escapeXml(it.pubDate || "")}</pubDate>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
${itemXml}
  </channel>
</rss>`;
};
