import { attachDatabasePool } from "@vercel/functions";
import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

const globalWithMongo = globalThis as typeof globalThis & { _mongoClient?: MongoClient };
// Reuse the pool across hot reloads. The driver connects lazily and can retry
// subsequent operations after an outage instead of retaining a rejected promise.
const existing = globalWithMongo._mongoClient;
const client = existing ?? new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
  maxPoolSize: 10,
  minPoolSize: 0,
  // Fail a request instead of leaving it waiting forever for a free connection.
  waitQueueTimeoutMS: 10000,
  maxIdleTimeMS: 5000,
});
globalWithMongo._mongoClient = client;
// Vercel freezes a server right after its response, which would leave idle connections open and
// use up the database's connection limit. This keeps it awake just long enough to close them.
if (!existing) attachDatabasePool(client);
// Preserve the historical database for connection strings without a DB path.
const uriDatabase = uri.split("://")[1]?.split("/")[1]?.split("?")[0];
const db = client.db(process.env.MONGODB_DB || (uriDatabase ? decodeURIComponent(uriDatabase) : "symdoc"));
export { client, db };
