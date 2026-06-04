import { Db, MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  maxPoolSize: 10,
  minPoolSize: 0,
  maxIdleTimeMS: 10000,
};

const globalWithMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
  _mongoDb?: Db;
  _mongoConnectPromise?: Promise<MongoClient>;
};

let client: MongoClient;
let db: Db;
let connectPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  if (!globalWithMongo._mongoClient) {
    globalWithMongo._mongoClient = new MongoClient(uri, options);
    globalWithMongo._mongoDb = globalWithMongo._mongoClient.db("symdoc");
    globalWithMongo._mongoConnectPromise = globalWithMongo._mongoClient.connect();
    globalWithMongo._mongoConnectPromise.catch(() => {});
  }
  client = globalWithMongo._mongoClient;
  db = globalWithMongo._mongoDb!;
  connectPromise = globalWithMongo._mongoConnectPromise!;
} else {
  client = new MongoClient(uri, options);
  db = client.db("symdoc");
  connectPromise = client.connect();
  // Prevent unhandled rejection if connection fails before any caller awaits it
  connectPromise.catch(() => {});
}

export { client, db, connectPromise };

// Kick off index creation after connection (non-blocking, import is lazy to avoid circular dep)
connectPromise.then(() => import("@/lib/db-indexes").then((m) => m.ensureIndexes())).catch(() => {});
