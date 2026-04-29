import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import { eq } from "drizzle-orm"
import * as schema from "./app-schema"
import type { ComboBundleLine } from "@/lib/combo-spec"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql, { schema })

async function main() {
  console.log("🏁 Seeding started...")

  // 1. Wipe out existing data to prevent duplicated packages across runs
  console.log("🧹 Cleaning up old data...")
  await sql`TRUNCATE TABLE activities, coupons CASCADE;`
  await sql`DELETE FROM combos;`

  // 2. Insert Activities
  const activitiesData = [
    {
      name: "Pro Go-Karting",
      slug: "pro-go-karting",
      type: "go_karting" as const,
      description: "Experience high-speed thrills on our state-of-the-art 1.2km track. Sodi RTX electric karts with boost technology.",
      shortDesc: "High-speed electric karting on a pro track.",
      image: "/photos/go-karting/go-karting-primary.jpg",
      rules: "Go Kart Basic Safety Rules\n\n\u2022 Minimum height & age required.\n\u2022 Not allowed for pregnant women or people with serious health issues.\n\u2022 Helmet is compulsory. Tie long hair & avoid loose clothing.\n\u2022 No bumping or hitting other karts or tires in the surrounding area.\n\u2022 Listen to marshals at all times, listen to marshals briefing carefully. Do not stop on track. Enter/exit only when told. Stay seated in the kart.\n\u2022 Keep hands on steering at all times. Report any issue immediately.",
      minPlayers: 1,
      maxPlayers: 12,
      minAge: 10,
      durationMin: 0,
      difficulty: "Intermediate",
      isActive: true,
      sortOrder: 1,
    },
    {
      name: "Cosmic Bowling",
      slug: "cosmic-bowling",
      type: "bowling" as const,
      description: "Neon lights, pumping music, and 4 professional lanes. The ultimate social experience.",
      shortDesc: "Neon lights and strike-worthy fun.",
      image: "/photos/bowling/bowling-primary.jpg",
      rules: "General Rules\n\n\u2022 Bowling shoes are compulsory, keep shoes dry (avoid slipping).\n\u2022 Follow staff instructions, do not step on the lane. Stay behind the foul line.\n\u2022 One player at a time, don't throw 2 balls at a time.\n\u2022 Keep food & drinks away from lanes.\n\u2022 Children must be supervised.\n\u2022 Use a suitable ball weight. Do not sit or climb on machines.\n\nPlay Safe. Respect the Lane. Enjoy the Game!",
      minPlayers: 1,
      maxPlayers: 6,
      minAge: 5,
      durationMin: 0,
      difficulty: "",
      isActive: true,
      sortOrder: 2,
    },
    {
      name: "Tactical Paintball",
      slug: "tactical-paintball",
      type: "paintball" as const,
      description: "Over 3 acres of immersive urban combat arenas. High-grade markers and protective gear.",
      shortDesc: "Adrenaline-pumping urban combat.",
      image: "/photos/paintball/paintball-primary.jpg",
      rules: "Paintball Basic Safety Rules\n\n\u2022 Mask ON = Game ON & Mask OFF = Game STOP\n\u2022 Don't touch the trigger unless playing. Never point outside the field.\n\u2022 No shooting in safe zones. Follow referee instructions.\n\u2022 Don't shoot too close. If very near, say \"SURRENDER\".\n\u2022 Avoid shooting at close range. Any damage or injury caused will be your responsibility.\n\u2022 No pushing or fighting. No abusive language.\n\u2022 Follow the marshal's instructions and enjoy your game.",
      minPlayers: 1,
      maxPlayers: 20,
      minAge: 12,
      durationMin: 0,
      difficulty: "Advanced",
      isActive: true,
      sortOrder: 3,
    },
    {
      name: "VR Multiplayer Arena",
      slug: "vr-multiplayer",
      type: "vr_multiplayer" as const,
      description: "State-of-the-art free-roam virtual reality gaming. Fully untethered VR experience with haptic response.",
      shortDesc: "Immersive free-roam VR gaming.",
      image: "/photos/arcade/arcade-1.png",
      rules: "Rules for FEC\n\n\u2022 Use all games properly\u2014 no hitting or misuse. Report any issue to staff immediately.\n\u2022 Keep food & drinks away from machines.\n\u2022 Kids must be accompanied by parents/guardians and do not leave them unattended.\n\u2022 Secure your belongings (mobile, wallet, etc.) Management will not be responsible for theft or lost.\n\u2022 Smoking, and drinking of alcohol inside the gaming premises is prohibited.\n\nBonus/game card is not applicable on go kart and paintball.",
      minPlayers: 1,
      maxPlayers: 4,
      minAge: 7,
      durationMin: 0,
      difficulty: "Medium",
      isActive: true,
      sortOrder: 4,
    },
    {
      name: "Happy Hippo Carnival",
      slug: "carnival",
      type: "carnival" as const,
      description: "Fun-filled carnival rides and games for the whole family. Enjoy exciting rides, carnival games, and entertainment for all ages.",
      shortDesc: "Happy Hippo Carnival rides and family fun.",
      image: "/photos/carnival/carnival-1.png",
      rules: "General Safety Rules - The Happy Hippo Carnival\n\n\u2022 Follow staff instructions at all times. No running inside the park.\n\u2022 No pushing or rough behavior. Children must be with adults.\n\u2022 Stay out of restricted areas. No alcohol or smoking allowed.\n\u2022 Follow height & age rules. Keep hands & legs inside. Do not stand or move while the ride is on.\n\u2022 Help us maintain a clean environment for a better experience.\n\u2022 Not allowed for pregnant women or people with serious health issues.\n\u2022 Kids must be accompanied by parents/guardians and do not leave them unattended.\n\n\ud83c\udff0 Bouncy / Inflatable Rules\n\n\u2022 Remove shoes & sharp items. No food or drinks inside.\n\u2022 Play safely \u2013 no rough play.\n\nStay Safe. Play Smart. Have Fun!",
      minPlayers: 1,
      maxPlayers: 20,
      minAge: 3,
      durationMin: 0,
      difficulty: "",
      isActive: true,
      sortOrder: 5,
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

  // 3b. Adventure Junkie combos (bundle_spec references game_pricing rows above)
  const priceRows = await db
    .select({
      id: schema.gamePricing.id,
      slug: schema.activities.slug,
      label: schema.gamePricing.label,
      price: schema.gamePricing.price,
    })
    .from(schema.gamePricing)
    .innerJoin(schema.activities, eq(schema.gamePricing.activityId, schema.activities.id))

  function pricingId(slug: string, labelContains: string) {
    const row = priceRows.find(
      (p) => p.slug === slug && p.label.toLowerCase().includes(labelContains.toLowerCase())
    )
    if (!row) throw new Error(`Seed: missing pricing for ${slug} / ${labelContains}`)
    return row.id
  }

  const bowlingStd = pricingId("cosmic-bowling", "standard")
  const paint50 = pricingId("tactical-paintball", "50")
  const kart10 = pricingId("pro-go-karting", "10 laps")

  const bowlingPrice = Number(priceRows.find((p) => p.id === bowlingStd)!.price)
  const paintPrice = Number(priceRows.find((p) => p.id === paint50)!.price)
  const kartPrice = Number(priceRows.find((p) => p.id === kart10)!.price)

  const pct = (orig: number, disc: number) =>
    orig > 0 ? Math.max(0, Math.min(100, Math.round((1 - disc / orig) * 100))) : 0

  const comboRows: Array<{
    name: string
    description: string
    originalPrice: string
    discountedPrice: string
    discountPercent: number
    activitiesIncluded: string
    bundleSpec: string
    sortOrder: number
  }> = [
      {
        name: "Combo 1 — Bowling + Paintball (50 shots)",
        description: "Bowling session plus 50-shot paintball package, per person.",
        originalPrice: String(bowlingPrice + paintPrice),
        discountedPrice: "900",
        discountPercent: pct(bowlingPrice + paintPrice, 900),
        activitiesIncluded: JSON.stringify(["cosmic-bowling", "tactical-paintball"]),
        bundleSpec: JSON.stringify([
          { activitySlug: "cosmic-bowling", pricingOptionId: bowlingStd },
          { activitySlug: "tactical-paintball", pricingOptionId: paint50 },
        ] satisfies ComboBundleLine[]),
        sortOrder: 1,
      },
      {
        name: "Combo 2 — Bowling + Go-Kart (10 laps)",
        description: "Bowling session plus 10 laps go-karting, per person.",
        originalPrice: String(bowlingPrice + kartPrice),
        discountedPrice: "850",
        discountPercent: pct(bowlingPrice + kartPrice, 850),
        activitiesIncluded: JSON.stringify(["cosmic-bowling", "pro-go-karting"]),
        bundleSpec: JSON.stringify([
          { activitySlug: "cosmic-bowling", pricingOptionId: bowlingStd },
          { activitySlug: "pro-go-karting", pricingOptionId: kart10 },
        ] satisfies ComboBundleLine[]),
        sortOrder: 2,
      },
      {
        name: "Combo 3 — Bowling + Paintball + Go-Kart",
        description: "Bowling, 50-shot paintball, and 10 laps go-karting, per person.",
        originalPrice: String(bowlingPrice + paintPrice + kartPrice),
        discountedPrice: "1400",
        discountPercent: pct(bowlingPrice + paintPrice + kartPrice, 1400),
        activitiesIncluded: JSON.stringify(["cosmic-bowling", "tactical-paintball", "pro-go-karting"]),
        bundleSpec: JSON.stringify([
          { activitySlug: "cosmic-bowling", pricingOptionId: bowlingStd },
          { activitySlug: "tactical-paintball", pricingOptionId: paint50 },
          { activitySlug: "pro-go-karting", pricingOptionId: kart10 },
        ] satisfies ComboBundleLine[]),
        sortOrder: 3,
      },
      {
        name: "Combo 4 — Paintball (50) + Go-Kart (10 laps)",
        description: "50-shot paintball package plus 10 laps go-karting, per person.",
        originalPrice: String(paintPrice + kartPrice),
        discountedPrice: "1100",
        discountPercent: pct(paintPrice + kartPrice, 1100),
        activitiesIncluded: JSON.stringify(["tactical-paintball", "pro-go-karting"]),
        bundleSpec: JSON.stringify([
          { activitySlug: "tactical-paintball", pricingOptionId: paint50 },
          { activitySlug: "pro-go-karting", pricingOptionId: kart10 },
        ] satisfies ComboBundleLine[]),
        sortOrder: 4,
      },
    ]

  await db.insert(schema.combos).values(comboRows)

  // 4. Insert Coupons
  await db.insert(schema.coupons).values([
    { code: "RACE10", discountType: "percentage", discountValue: "10", maxDiscount: "500", minOrderAmount: "1000", isActive: true },
    { code: "FIRST20", discountType: "fixed", discountValue: "200", minOrderAmount: "800", isActive: true },
    { code: "OCTANE50", discountType: "percentage", discountValue: "50", maxDiscount: "2000", minOrderAmount: "4000", isActive: true },
  ]).catch(console.error);

  console.log("✅ Seeding complete!")
}

main().catch(console.error)
