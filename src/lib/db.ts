import "server-only";
import { MongoClient } from "mongodb";

// A placeholder host lets `next build` run without secrets. Real requests fail with its name in the error.
const uri = process.env.MONGODB_URI || "mongodb://mongodb-uri-is-not-set";

// Reuse one client across hot reloads in development.
const globalForMongo = globalThis as unknown as { mongo?: MongoClient };
const client = (globalForMongo.mongo ??= new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 }));

export const db = client.db(process.env.MONGODB_DB || "bechedaw");
