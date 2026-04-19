import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./app-schema"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql, { schema })

async function main() {
  console.log("🏁 Seeding started...")

  // 1. Wipe out existing data to prevent duplicated packages across runs
  console.log("🧹 Cleaning up old data...")
  await sql`TRUNCATE TABLE activities, coupons CASCADE;`

  // 2. Insert Activities
  const activitiesData = [
    {
      name:        "Pro Go-Karting",
      slug:        "pro-go-karting",
      type:        "go_karting" as const,
      description: "Experience high-speed thrills on our state-of-the-art 1.2km track. Sodi RTX electric karts with boost technology.",
      shortDesc:   "High-speed electric karting on a pro track.",
      image:       "/photos/go-karting/go-karting-1.jpg",
      rules:       "Must be 14+ years old\nFlat shoes required\nHelmet provided\nNo loose clothing",
      minPlayers:  1,
      maxPlayers:  12,
      minAge:      14,
      durationMin: 15,
      difficulty:  "Intermediate",
      isActive:    true,
      sortOrder:   1,
    },
    {
      name:        "Cosmic Bowling",
      slug:        "cosmic-bowling",
      type:        "bowling" as const,
      description: "Neon lights, pumping music, and 16 professional lanes. The ultimate social experience.",
      shortDesc:   "Neon lights and strike-worthy fun.",
      image:       "/photos/bowling/bowling-1.png",
      rules:       "Bowling shoes provided\nMax 6 people per lane\nNo outside food",
      minPlayers:  1,
      maxPlayers:  6,
      minAge:      5,
      durationMin: 60,
      difficulty:  "Easy",
      isActive:    true,
      sortOrder:   2,
    },
    {
      name:        "Tactical Paintball",
      slug:        "tactical-paintball",
      type:        "paintball" as const,
      description: "Over 3 acres of immersive urban combat arenas. High-grade markers and protective gear.",
      shortDesc:   "Adrenaline-pumping urban combat.",
      image:       "/photos/paintball/paintball-1.png",
      rules:       "Safety mask must be on at all times\nNo firing at close range (< 10ft)\nListen to marshals",
      minPlayers:  4,
      maxPlayers:  20,
      minAge:      12,
      durationMin: 120,
      difficulty:  "Advanced",
      isActive:    true,
      sortOrder:   3,
    },
    {
      name:        "VR Multiplayer Arena",
      slug:        "vr-multiplayer",
      type:        "vr_multiplayer" as const,
      description: "State-of-the-art free-roam virtual reality gaming. Fully untethered VR experience with haptic response.",
      shortDesc:   "Immersive free-roam VR gaming.",
      image:       "/photos/arcade/arcade-1.png",
      rules:       "VR headset provided\nListen to instructions carefully\nNot recommended for people with motion sickness",
      minPlayers:  1,
      maxPlayers:  4,
      minAge:      7,
      durationMin: 30,
      difficulty:  "Medium",
      isActive:    true,
      sortOrder:   4,
    },
    {
      name:        "Carnival",
      slug:        "carnival",
      type:        "carnival" as const,
      description: "Fun-filled carnival rides and games for the whole family. Enjoy exciting rides, carnival games, and entertainment for all ages.",
      shortDesc:   "Carnival rides and family fun.",
      image:       "/photos/carnival/carnival-1.png",
      rules:       "Children must be accompanied by adults\nFollow ride height requirements",
      minPlayers:  1,
      maxPlayers:  20,
      minAge:      3,
      durationMin: 60,
      difficulty:  "Easy",
      isActive:    true,
      sortOrder:   5,
    }
  ]

  const insertedActivities = await db.insert(schema.activities)
    .values(activitiesData)
    .returning();

  // Ensure we have activities to proceed with
  if (!insertedActivities || insertedActivities.length === 0) {
      console.log("No activities inserted or found. Exiting.")
      return;
  }


  // 3. Insert Pricing
  for (const activity of insertedActivities) {
    if (activity.type === "bowling") {
      await db.insert(schema.gamePricing).values([
        { activityId: activity.id, label: "Standard Admission", pricingType: "per_person", price: "899", quantity: null, durationMinutes: 60, isActive: true },
      ])
    } else if (activity.type === "go_karting") {
      await db.insert(schema.gamePricing).values([
        { activityId: activity.id, label: "10 Laps", pricingType: "per_laps", price: "600", quantity: 10, durationMinutes: null, isActive: true },
        { activityId: activity.id, label: "20 Laps", pricingType: "per_laps", price: "1000", quantity: 20, durationMinutes: null, isActive: true },
        { activityId: activity.id, label: "10 Minutes", pricingType: "per_minutes", price: "750", quantity: null, durationMinutes: 10, isActive: true },
      ])
    } else if (activity.type === "paintball") {
      await db.insert(schema.gamePricing).values([
        { activityId: activity.id, label: "50 Pallets / 25 min", pricingType: "per_package", price: "700", quantity: 50, durationMinutes: 25, isActive: true },
        { activityId: activity.id, label: "100 Pallets / 50 min", pricingType: "per_package", price: "1200", quantity: 100, durationMinutes: 50, isActive: true },
      ])
    } else if (activity.type === "carnival") {
      await db.insert(schema.gamePricing).values([
        { activityId: activity.id, label: "Entry Pass", pricingType: "per_person", price: "399", quantity: null, durationMinutes: 60, isActive: true },
      ])
    } else {
      await db.insert(schema.gamePricing).values([
        { activityId: activity.id, label: "10 Minutes Session", pricingType: "per_minutes", price: "500", quantity: null, durationMinutes: 10, isActive: true },
      ])
    }
  }

  // 4. Insert Coupons
  await db.insert(schema.coupons).values([
    { code: "RACE10",  discountType: "percentage", discountValue: "10", maxDiscount: "500", minOrderAmount: "1000", isActive: true },
    { code: "FIRST20", discountType: "fixed",      discountValue: "200", minOrderAmount: "800", isActive: true },
    { code: "OCTANE50", discountType: "percentage", discountValue: "50", maxDiscount: "2000", minOrderAmount: "4000", isActive: true },
  ]).catch(console.error);

  console.log("✅ Seeding complete!")
}

main().catch(console.error)
