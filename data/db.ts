import { Db, MongoClient, ServerApiVersion } from "mongodb";

const uri = "mongodb+srv://symdoc:symdoc@cluster-0.g7vi2ms.mongodb.net/?appName=Cluster-0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// 1. Establish the connection immediately
// This uses "Top-Level Await" (requires Node.js 14.8+ or modern build tools)
await client.connect();

// 2. Initialize the database instance
const db: Db = client.db("symdoc");

// 3. (Optional) Test the connection
try {
  await db.command({ ping: 1 });
  console.log("MongoDB connected and db exported!");
} catch (error) {
  console.error("MongoDB connection failed:", error);
}

// 4. Export both the client (for closing) and the db (for queries)
export { client, db };
