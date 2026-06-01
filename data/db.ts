import { Db, MongoClient, ServerApiVersion } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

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
};

let client: MongoClient;
let db: Db;

// In Next.js, hot reloading in development can cause multiple MongoClient instances to be created,
// or cause old topologies to close. We cache the client and db instances globally.
const globalWithMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
  _mongoDb?: Db;
};

if (process.env.NODE_ENV === "development") {
  if (!globalWithMongo._mongoClient) {
    globalWithMongo._mongoClient = new MongoClient(uri, options);
    globalWithMongo._mongoDb = globalWithMongo._mongoClient.db("symdoc");
  }
  client = globalWithMongo._mongoClient;
  db = globalWithMongo._mongoDb!;
} else {
  client = new MongoClient(uri, options);
  db = client.db("symdoc");
}

// Connect lazily and test connection safely, avoiding blocking Next.js builds
if (process.env.NEXT_PHASE !== "phase-production-build") {
  client.connect()
    .then(() => db.command({ ping: 1 }))
    .then(() => {
      console.log("MongoDB connected successfully and cached globally");
    })
    .catch((error) => {
      console.error("\n========================================================");
      console.error("❌ MONGODB CONNECTION FAILED:", error.message);
      
      const isSSLAlert = error.message.includes("alert") || 
                          error.message.includes("SSL") || 
                          error.message.includes("tls") || 
                          error.message.includes("handshake");
                          
      if (isSSLAlert) {
        console.error("\n👉 DIAGNOSIS: MongoDB Atlas SSL Alert 80 (TLS handshake rejection).");
        console.error("👉 CAUSE: Your current network IP address is not whitelisted in MongoDB Atlas.");
        console.error("👉 SOLUTION:");
        console.error("   1. Log into your MongoDB Atlas Dashboard (https://cloud.mongodb.com)");
        console.error("   2. Go to 'Security' -> 'Network Access' on the left sidebar");
        console.error("   3. Click 'Add IP Address'");
        console.error("   4. Select 'Add Current IP Address' or enter '0.0.0.0/0' to allow access from anywhere.");
        console.error("   5. Click 'Confirm' and wait 1 minute for changes to deploy.");
      } else {
        console.error("\n👉 SOLUTION: Verify that your local MongoDB server is running or that your MONGODB_URI is correct.");
      }
      console.error("========================================================\n");
    });
}

// 4. Export both the client (for closing) and the db (for queries)
export { client, db };
