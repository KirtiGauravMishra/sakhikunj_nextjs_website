// Puts the content pack (content.json and media/) into an EMPTY database and the API's upload folder. See docs/CLOUD.md.
//   node scripts/load-content.mjs <unpacked pack> <backend checkout> [mongodb address]
import { cpSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
const [pack, backend, uri = "mongodb://127.0.0.1:27017/sakhikunj_cloud"] = process.argv.slice(2);
if (!pack || !backend) throw new Error("Usage: node scripts/load-content.mjs <unpacked pack> <backend checkout> [mongodb address]");
const api = resolve(backend, "apps/api"), mongoose = createRequire(join(api, "package.json"))("mongoose");
const content = mongoose.mongo.BSON.EJSON.parse(readFileSync(join(pack, "content.json"), "utf8"), { relaxed: false });
await mongoose.connect(uri);
try {
  const db = mongoose.connection.db;
  for (const name in content) if (await db.collection(name).countDocuments()) throw new Error(`"${name}" already has content in this database. Nothing was changed.`);
  for (const name in content) { if (content[name].length) await db.collection(name).insertMany(content[name]); console.log(name, content[name].length); }
  cpSync(join(pack, "media"), join(api, "uploads"), { recursive: true });
} finally { await mongoose.disconnect(); }
