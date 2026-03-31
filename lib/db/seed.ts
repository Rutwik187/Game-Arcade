import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./app-schema"
import "dotenv/config"

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql, { schema })

async function main() {
  console.log("🏁 Seeding started...")

  // 2. Insert Activities
  const activitiesData = [
    {
      name:        "Pro Go-Karting",
      slug:        "pro-go-karting",
      type:        "go_karting" as const,
      description: "Experience high-speed thrills on our state-of-the-art 1.2km track. Sodi RTX electric karts with boost technology.",
      shortDesc:   "High-speed electric karting on a pro track.",
      image:       "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=1200",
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
      image:       "https://images.unsplash.com/photo-1544178170-c032014022ee?auto=format&fit=crop&q=80&w=1200",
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
      image:       "https://images.unsplash.com/photo-1505330622279-bf7d7fc918f4?auto=format&fit=crop&q=80&w=1200",
      rules:       "Safety mask must be on at all times\nNo firing at close range (< 10ft)\nListen to marshals",
      minPlayers:  4,
      maxPlayers:  20,
      minAge:      12,
      durationMin: 120,
      difficulty:  "Advanced",
      isActive:    true,
      sortOrder:   3,
    }
  ]

  const insertedActivities = await db.insert(schema.activities).values(activitiesData).returning()

  // 3. Insert Pricing & Slots
  for (const activity of insertedActivities) {
    // Pricing
    const pricingData = [
        { activityId: activity.id, label: "Morning",   dayType: "weekday" as const, startTime: "10:00", endTime: "17:00", pricePerPerson: "899" },
        { activityId: activity.id, label: "Evening",   dayType: "peak" as const,    startTime: "17:00", endTime: "22:00", pricePerPerson: "1199" },
        { activityId: activity.id, label: "Weekend",   dayType: "weekend" as const, startTime: "10:00", endTime: "23:00", pricePerPerson: "1299" },
    ]
    await db.insert(schema.pricing).values(pricingData)

    // Slots (Mocking a few for different times)
    const slotTimes = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"]
    const slots = slotTimes.flatMap(time => {
        const [h, m] = time.split(":")
        const endH = (parseInt(h) + (activity.durationMin >= 60 ? activity.durationMin/60 : 1)).toString().padStart(2, "0")
        
        return [
            { activityId: activity.id, startTime: `${time}`, endTime: `${endH}:${m}`, dayType: "weekday" as const, maxCapacity: activity.maxPlayers, isActive: true },
            { activityId: activity.id, startTime: `${time}`, endTime: `${endH}:${m}`, dayType: "weekend" as const, maxCapacity: activity.maxPlayers, isActive: true },
        ]
    })
    await db.insert(schema.timeSlots).values(slots)
  }

  // 4. Insert Coupons
  await db.insert(schema.coupons).values([
    { code: "RACE10",  discountType: "percentage", discountValue: "10", maxDiscount: "500", minOrderAmount: "1000", isActive: true },
    { code: "FIRST20", discountType: "fixed",      discountValue: "200", minOrderAmount: "800", isActive: true },
    { code: "OCTANE50", discountType: "percentage", discountValue: "50", maxDiscount: "2000", minOrderAmount: "4000", isActive: true },
  ])

  console.log("✅ Seeding complete!")
}

main().catch(console.error)
