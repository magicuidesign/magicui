#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const payload = JSON.parse(fs.readFileSync("payload.json", "utf8"));
const articles = (payload && payload.data && payload.data.articles) || [];
if (!Array.isArray(articles) || articles.length === 0) process.exit(0);

const folder = path.join("apps", "www", "content", "blog");
fs.mkdirSync(folder, { recursive: true });

// The slug comes from a webhook. Reject anything that could leave the blog folder.
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

for (const a of articles) {
  if (typeof a.slug !== "string" || !slugPattern.test(a.slug)) {
    throw new Error(`Invalid article slug: ${JSON.stringify(a.slug)}`);
  }
  const fmObj = {
    title: a.title || "",
    description: a.meta_description || "",
    image: a.image_url || "",
    author: "Dillion Verma",
    tags: Array.isArray(a.tags) ? a.tags : [],
    publishedOn: a.created_at || "",
    featured: true,
  };
  const fm =
    "---\n" + yaml.dump(fmObj, { noRefs: true, lineWidth: 0 }) + "---\n";
  const body = String(a.content_markdown || "");
  const file = path.join(folder, `${a.slug}.mdx`);
  fs.writeFileSync(file, fm + body, "utf8");
  console.log(`Wrote ${file}`);
}
