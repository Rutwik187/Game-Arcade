import { Pool } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-serverless"
import { env } from "@/lib/env"
import * as authSchema from "./auth-schema"
import * as appSchema  from "./app-schema"

const schema = {
    ...authSchema,
    ...appSchema
}

// Neon Serverless Pool (Required for Transaction Support over WebSockets)
const pool = new Pool({ connectionString: env.DATABASE_URL })

export const db = drizzle(pool, { schema })

export type DB = typeof db
export type Schema = typeof schema
