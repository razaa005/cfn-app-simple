const express = require("express");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");
const serverless = require("serverless-http");

const validateQueryParams = require("./validators/validateQueryParams");
const buildRssXml = require("./helpers/buildRssXml");

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

const FEED_CONFIG_PATH = path.join(__dirname, "data", "feed-config.json");
const PARTNER_CONFIG_PATH = path.join(__dirname, "data", "partner-config.json");
const TEMPLATE_CONFIG_PATH = path.join(__dirname, "data", "template-config.json");
const RSS_TEMPLATE_PATH = path.join(__dirname, "templates", "rss.hbs");

let feedConfig = readJson(FEED_CONFIG_PATH);
let partnerConfig = readJson(PARTNER_CONFIG_PATH);
let templateConfig = readJson(TEMPLATE_CONFIG_PATH);

// cache compiled template (friend-style performance)
let rssTemplate = handlebars.compile(fs.readFileSync(RSS_TEMPLATE_PATH, "utf8"));

const app = express();

// RSS endpoint
app.get("/articles", (req, res) => {
  const q = req.query || {};
  const errors = validateQueryParams(q);

  if (errors.length) {
    return res.status(400).json({ ok: false, errors });
  }

  // partner check
  if (!partnerConfig.partners?.[q.api_key]) {
    return res.status(401).json({ ok: false, message: "Invalid api_key" });
  }

  const feed = feedConfig.feeds?.[q.feed];
  if (!feed) {
    return res.status(400).json({ ok: false, message: "Unknown feed" });
  }

  // Demo items (replace later with BBC FABL logic)
  const items = [
    {
      title: "Example item 1",
      link: "https://www.bbc.co.uk",
      guid: "example-1",
      description: "Example description 1",
      pubDate: new Date().toUTCString(),
    },
    {
      title: "Example item 2",
      link: "https://www.bbc.co.uk",
      guid: "example-2",
      description: "Example description 2",
      pubDate: new Date().toUTCString(),
    },
  ];

  const xml = buildRssXml({
    title: feed.title,
    link: "https://www.bbc.co.uk",
    description: feed.description,
    items,
  });

  // template-config exists for parity with friend repo (future use)
  void templateConfig;

  res.set("content-type", "application/rss+xml; charset=utf-8");
  return res.status(200).send(rssTemplate({ xml }));
});

// reload configs (like friend code)
app.post("/refresh-config", (req, res) => {
  try {
    feedConfig = readJson(FEED_CONFIG_PATH);
    partnerConfig = readJson(PARTNER_CONFIG_PATH);
    templateConfig = readJson(TEMPLATE_CONFIG_PATH);
    rssTemplate = handlebars.compile(fs.readFileSync(RSS_TEMPLATE_PATH, "utf8"));
    return res.status(200).json({ ok: true, message: "Config refreshed" });
  } catch (e) {
    return res.status(500).json({ ok: false, message: e.message });
  }
});

// Lambda entrypoint
const { fetchFablTopic } = require("./helpers/fablClient");

app.get("\/fabl-topic", async (req, res) => {
  try {
    const topicId = req.query.topicId;
    if (!topicId) return res.status(400).json({ ok: false, message: "Missing topicId" });

    const data = await fetchFablTopic({ topicId });
    return res.status(200).json({ ok: true, data });
  } catch (e) {
    return res.status(500).json({ ok: false, message: e.message });
  }
});

module.exports.handler = serverless(app);
