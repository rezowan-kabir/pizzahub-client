import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// Some connection strings are copied with empty query options
// (e.g. "...&compressors="), which the MongoDB driver rejects at parse time.
// Operate on the query string only so the rest of the URI is never
// re-serialized or altered. Never log the URI.
function sanitizeMongoUrl(url: string): string {
  const queryIndex = url.indexOf("?");
  if (queryIndex === -1) return url;
  const base = url.slice(0, queryIndex);
  const params = url
    .slice(queryIndex + 1)
    .split("&")
    .filter((param) => {
      const eqIndex = param.indexOf("=");
      return eqIndex > 0 && param.slice(eqIndex + 1).trim().length > 0;
    });
  if (params.length === 0) return base;
  return `${base}?${params.join("&")}`;
}

const client = new MongoClient(
  sanitizeMongoUrl(process.env.MONGODB_URL as string)
);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
});