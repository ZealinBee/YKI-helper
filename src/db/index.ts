// Drizzle client for Neon Postgres over HTTP. The HTTP driver is stateless, so
// it works in serverless functions without connection pooling.

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and add your Neon connection string.");
}

export const db = drizzle({ client: neon(url), schema });
