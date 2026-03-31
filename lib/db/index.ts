import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import { env } from "@/lib/env"
import * as authSchema from "./auth-schema"
import * as appSchema  from "./app-schema"

const sql = neon(env.DATABASE_URL)

export const dbStatus = {
    auth: authSchema,
    app:  appSchema
}

// Merge schemas for the client
const schema = {
    ...authSchema,
    ...appSchema
}

export const db = drizzle(sql, { schema })

export type DB = typeof db
export type Schema = typeof schema
