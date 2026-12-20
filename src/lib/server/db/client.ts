import {neon} from "@neondatabase/serverless";
import {drizzle} from "drizzle-orm/neon-http";
import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

const databaseUrl=process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required for API routes");
}

const relations=defineRelations(schema);

export const db=drizzle({
  client: neon(databaseUrl),
  relations
});