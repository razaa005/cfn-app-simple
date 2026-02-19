const express = require("express");
const serverless = require("serverless-http");

const app = express();

// Simple API key (same style as your friend’s URL)
const EXPECTED_API_KEY = process.env.API_KEY || "partner_a_api_key";

function rssXml({ title, link, description, items }) {
  const escape = (s) => String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

  const now = new Date().toUTCString();

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(title)}</title>
    <description>${escape(description)}</description>
    <link>${escape(link)}</link>
    <language>en-gb</language>
    <pubDate>${escape(now)}</pubDate>
    ${items.map(i => `
    <item>
      <title>${escape(i.title)}</title>
      <link>${escape(i.link)}</link>
      <guid>${escape(i.guid || i.link)}</guid>
      <pubDate>${escape(i.pubDate)}</pubDate>
    </item>`).join("")}
  </channel>
</rss>`;
}

app.get("/articles", (req, res) => {
  const { api_key, feed } = req.query;

  if (api_key !== EXPECTED_API_KEY) {
    // NOTE: This is your code’s auth. Different from Lambda “Forbidden”.
    return res.status(401).json({ ok: false, message: "Invalid api_key" });
  }

  // For learning: return a sample RSS like the XML you attached
  // (you can later make this dynamic)
  const xml = rssXml({
    title: feed || "England",
    link: "https://www.bbc.com/news/england",
    description: "Sample RSS output",
    items: [
      {
        title: "Example item 1",
        link: "https://www.bbc.com/news/example-1",
        guid: "https://www.bbc.com/news/example-1",
        pubDate: new Date().toISOString(),
      },
      {
        title: "Example item 2",
        link: "https://www.bbc.com/news/example-2",
        guid: "https://www.bbc.com/news/example-2",
        pubDate: new Date().toISOString(),
      },
    ],
  });

  res.set("content-type", "application/rss+xml; charset=utf-8");
  return res.status(200).send(xml);
});

app.get("/", (req, res) => {
  res.status(200).json({ ok: true, message: "Lambda URL OK. Try /articles" });
});

// IMPORTANT: Express must be wrapped for Lambda
module.exports.handler = serverless(app);
