import { client, db } from "@/data/db";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";


export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),   
  experimental: { joins: true },
  emailAndPassword: {
    enabled: true,
  },
});
