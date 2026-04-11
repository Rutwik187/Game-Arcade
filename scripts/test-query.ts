import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function run() {
  try {
    const data = await sql`select "activities"."id", "activities"."slug", "activities"."type", "activities"."name", "activities"."description", "activities"."short_desc", "activities"."min_players", "activities"."max_players", "activities"."min_age", "activities"."duration_min", "activities"."difficulty", "activities"."rules", "activities"."is_active", "activities"."sort_order", "activities"."created_at", "activities"."updated_at", "activities_gamePricing"."data" as "gamePricing" from "activities" "activities" left join lateral (select coalesce(json_agg(json_build_array("activities_gamePricing"."id", "activities_gamePricing"."activity_id", "activities_gamePricing"."label", "activities_gamePricing"."pricing_type", "activities_gamePricing"."price", "activities_gamePricing"."quantity", "activities_gamePricing"."duration_minutes", "activities_gamePricing"."description", "activities_gamePricing"."is_active", "activities_gamePricing"."sort_order", "activities_gamePricing"."created_at", "activities_gamePricing"."updated_at")), '[]'::json) as "data" from "game_pricing" "activities_gamePricing" where "activities_gamePricing"."activity_id" = "activities"."id") "activities_gamePricing" on true where "activities"."is_active" = true order by "activities"."sort_order" asc`;
    console.log(data);
  } catch(e) {
    console.error("PG ERROR DETAILS:", e);
  }
}
run();
