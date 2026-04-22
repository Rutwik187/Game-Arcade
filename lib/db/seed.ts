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
      image: "/photos/go-karting/go-karting-1.jpg",
      rules: "Safety Rules\n\n\ud83d\udc64 Driver Eligibility\n\n\u2022  Minimum height: (set e.g. 4 ft / 120 cm)\n\u2022  Minimum age: (e.g. 10+ or as per your policy)\n\u2022  No intoxicated or under-influence persons allowed\n\u2022  Not allowed for:\n    * Pregnant women\n    * People with heart/back/neck issues\n    * Anyone feeling dizzy or unwell\n\n\u2501\n\n\ud83e\udea6 Mandatory Safety Gear\n\n\u2022  Helmet must be worn at all times\n\u2022  Hair must be tied (for long hair)\n\u2022  Closed shoes required (no slippers/sandals)\n\u2022  Loose clothing, scarves, dupattas not allowed\n\n\u2501\n\n\ud83d\udea6 Driving Rules (On Track)\n\n\u2022  No bumping or deliberate collisions\n\u2022  No drifting, spinning, or reckless driving\n\u2022  Maintain safe distance from other karts\n\u2022  Follow track direction \u2013 no reverse driving\n\u2022  No stopping in the middle of the track\n\u2022  Obey all marshal instructions immediately\n\n\u2501\n\n\ud83d\udea8 Flag Signals (Must Understand)\n\n\u2022  \ud83d\udfe2 Green: Start / Track clear\n\u2022  \ud83d\udfe1 Yellow: Slow down \u2013 caution ahead\n\u2022  \ud83d\udd34 Red: Stop immediately\n\u2022  \u26ab Black: Exit track (rule violation or issue)\n\u2022  \ud83c\udfc1 Chequered: Race finished\n\n\ud83d\udc49 Display these clearly at entry and briefing area\n\n\u2501\n\n\ud83e\uddd1\u200d\u2708\ufe0f Pit & Entry/Exit Rules\n\n\u2022  Enter/exit only when instructed by staff\n\u2022  Sit properly before kart starts\n\u2022  No getting out of kart on track\n\u2022  Hands on steering, feet inside kart at all times\n\n\u2501\n\n\u2699\ufe0f Kart Safety\n\n\u2022  Seat belt must be secured before start\n\u2022  Do not touch engine or mechanical parts\n\u2022  Report any issue (brake, steering) immediately\n\n\u2501\n\n\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 For Parents / Spectators\n\n\u2022  No leaning over barriers\n\u2022  Keep safe distance from track\n\u2022  Children must be supervised\n\n\u2501\n\n\ud83e\uddef Emergency & Operations\n\n\u2022  Follow marshal instructions without delay\n\u2022  In case of accident, stay seated unless told otherwise\n\u2022  Fire extinguishers and first-aid must be accessible\n\u2022  Staff must be trained in emergency handling",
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
      image: "/photos/bowling/bowling-1.png",
      rules: "\ud83c\udfb3 10-Pin Bowling Safety Rules\n\n\ud83d\udc64 General Rules\n\n\u2022  Follow staff instructions at all times\n\u2022  Do not run inside the bowling area\n\u2022  Food & drinks must stay away from the lane area\n\u2022  Children must be supervised by adults\n\u2022  Report any spills or hazards immediately\n\n\u2501\n\n\ud83d\udc5f Proper Footwear\n\n\u2022  Only bowling shoes allowed on lanes\n\u2022  No outside shoes beyond seating area\n\u2022  Ensure shoes are dry before stepping on the approach\n    \ud83d\udc49 (Wet floors = major slipping hazard)\n\n\u2501\n\n\ud83d\udeb6\u200d\u2642\ufe0f Approach Area Safety\n\n\u2022  Do not step onto the lane (oiled surface is slippery)\n\u2022  Stay behind the foul line\n\u2022  Only one person bowls at a time per lane\n\u2022  Wait for your turn\u2014respect lane courtesy\n\n\u2501\n\n\ud83c\udfaf While Bowling\n\n\u2022  Hold the ball properly with both hands before throw\n\u2022  Make sure the lane is clear before bowling\n\u2022  Do not throw the ball if someone is on the lane\n\u2022  No trick shots, jumping, or horseplay\n\n\u2501\n\n\u26a0\ufe0f Ball Handling Safety\n\n\u2022  Use the correct ball weight (avoid injury)\n\u2022  Keep fingers away from ball return opening\n\u2022  Do not insert fingers while ball is moving/returning\n\u2022  Never climb or sit on ball return machines\n\n\u2501\n\n\ud83e\uddd1\u200d\ud83e\udd1d\u200d\ud83e\uddd1 Player Conduct\n\n\u2022  No pushing, rough play, or distractions\n\u2022  Avoid crossing into other lanes during play\n\u2022  Maintain safe distance from other players\n\n\u2501\n\n\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 Kids Safety\n\n\u2022  Use lighter balls and lane bumpers for kids\n\u2022  Adults must assist young children\n\u2022  No running or playing near lanes\n\n\u2501\n\n\ud83d\udee0\ufe0f Equipment Safety\n\n\u2022  Do not tamper with scoring system or machines\n\u2022  Report stuck balls or pin issues to staff\n\u2022  Do not enter pinsetter area (strictly restricted)\n\n\u2501\n\n\ud83d\udea8 Emergency Rules\n\n\u2022  Follow staff instructions during any issue\n\u2022  In case of injury, inform staff immediately",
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
      image: "/photos/paintball/paintball-1.png",
      rules: "\ud83d\udee1\ufe0f 1. Mandatory Protective Gear\n\n\u2022  Always wear a full-face mask (goggles + face protection)\n\u2022  Use chest guard, gloves, and neck protector (recommended)\n\u2022  Never remove your mask inside the playing field\n\n\u2501\n\n\ud83d\udd2b 2. Marker (Gun) Safety\n\n\u2022  Keep barrel cover (barrel sock) ON when not playing\n\u2022  Finger off the trigger unless shooting\n\u2022  Never point the marker at someone outside the game\n\u2022  Use only field-approved markers and paintballs\n\n\u2501\n\n\ud83d\udea7 3. Field Rules & Boundaries\n\n\u2022  Stay within designated playing area\n\u2022  Respect safe zones (no shooting allowed)\n\u2022  Follow referee instructions at all times\n\u2022  No blind firing (shoot only when you can see your target)\n\n\u2501\n\n\u26a0\ufe0f 4. Safe Shooting Distance\n\n\u2022  Maintain minimum distance (usually 10\u201315 feet)\n\u2022  If too close \u2192 say \u201cSURRENDER\u201d instead of shooting\n\u2022  Avoid aiming at head, neck, or groin\n\n\u2501\n\n\ud83d\udc55 5. Proper Clothing\n\n\u2022  Wear full sleeves and full pants\n\u2022  Use closed shoes with good grip\n\u2022  Avoid loose or slippery clothing\n\n\u2501\n\n\ud83d\udeab 6. Behavior & Discipline\n\n\u2022  No physical contact (pushing, grabbing)\n\u2022  No abusive language or aggressive behavior\n\u2022  No running blindly or unsafe sliding in tight indoor spaces\n\n\u2501\n\n\ud83e\uddd1\u200d\u2695\ufe0f 7. Health & Emergency Readiness\n\n\u2022  Keep a first-aid kit on site\n\u2022  Staff should be trained for emergencies\n\u2022  Players with asthma/heart issues should inform beforehand\n\n\u2501\n\n\ud83e\uddfe 8. Briefing Before Game\n\n\u2022  Mandatory safety briefing for all players\n\u2022  Explain rules, signals, and emergency stop command\n\u2022  Ensure every player understands before starting\n\n\u2501\n\n\ud83d\uded1 Golden Rule\n\n\ud83d\udc49 Mask ON = Game ON\n\ud83d\udc49 Mask OFF = Game STOP",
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
      rules: "Game Zone Safety & Rules\n\n\ud83d\udc64 General Rules\n\n\u2022  Follow all staff instructions at all times\n\u2022  No running, pushing, or rough behavior\n\u2022  Maintain queue discipline at all game stations\n\u2022  Children must be supervised by adults\n\u2022  Do not enter restricted or staff-only areas\n\n\u2501\n\n\u26a1 Electrical & Equipment Safety\n\n\u2022  Do not touch wires, plugs, or open panels\n\u2022  Do not hit, kick, or misuse machines\n\u2022  Report any malfunction immediately\n\u2022  Do not insert coins/cards forcefully\n\u2022  Keep liquids away from all machines\n\n\u2501\n\n\ud83d\udd79\ufe0f While Playing Games\n\n\u2022  Use equipment gently and as instructed\n\u2022  Wait for your turn\u2014no crowding around machines\n\u2022  Do not distract other players during gameplay\n\u2022  Follow time limits for each game\n\u2022  Stop immediately if staff instructs\n\n\u2501\n\n\ud83e\udd7d VR / Simulator Safety (if applicable)\n\n\u2022  Wear VR headset properly as guided\n\u2022  Stay within marked play area\n\u2022  Do not remove headset while moving\n\u2022  Not recommended for:\n    * People with epilepsy\n    * Heart conditions or motion sickness\n\u2022  Stop if you feel dizzy or uncomfortable\n\n\u2501\n\n\ud83d\udc5f Personal Safety\n\n\u2022  Wear comfortable clothing and proper footwear\n\u2022  Secure loose items (mobile, wallet, etc.)\n\u2022  Tie long hair where required\n\u2022  No food or drinks near gaming equipment\n\n\u2501\n\n\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 Kids Safety\n\n\u2022  Use age-appropriate games only\n\u2022  Parents should guide younger children\n\u2022  No climbing on machines or seats\n\n\u2501\n\n\ud83d\udeab Restricted Behavior\n\n\u2022  No smoking, alcohol, or intoxicated entry\n\u2022  No abusive language or fighting\n\u2022  No damaging property (penalty will apply)",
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
      rules: "General Safety Rules (For All Visitors)\n\n\u2022  Follow instructions given by staff at all times\n\u2022  Do not run inside the park premises\n\n\u2022  No pushing, jumping queues, or rough behavior\n\u2022  Children must be supervised by adults\n\u2022  Do not enter restricted or staff-only areas\n\u2022  No alcohol, smoking, or intoxicated entry allowed\n\n\u2501\n\n\ud83c\udfa2 Ride Safety Rules\n\n\u2022  Follow height, weight, and age restrictions.\n\u2022  Always use seat belts / safety bars properly\n\u2022  Keep hands, arms, and legs inside the ride at all times\n\u2022  Do not stand or move during the ride\n\u2022  Remove loose items\n\u2022  Do not ride if:\n    * Pregnant\n    * Have heart/back/neck problems\n    * Feeling dizzy or unwell\n\n\u2501\n\n\ud83c\udff0 Inflatable / Bouncy Castle Rules\n\n\u2022  Remove shoes, sharp objects, and accessories\n\u2022  No food or drinks inside inflatables\n\u2022  Limit number of children at one time (capacity control)\n\u2022  Separate small kids and bigger kids if possible\n\u2022  No flips, wrestling, or rough play\n\u2022  Exit immediately if instructed by Staff.\n\n\u2501\n\n\ud83d\udea8 Emergency Rules\n\n\u2022  Follow staff instructions during any emergency\n\u2022  Do not panic or rush\n\u2022  Emergency exits should be clearly marked\n\u2022  First-aid station location should be displayed",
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
