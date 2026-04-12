import { db } from "../lib/db"
import { giftCardBonusConfigs } from "../lib/db/app-schema"
import { eq } from "drizzle-orm"

async function seedBonusConfigs() {
    console.log("🌱 Seeding Gift Card Bonus Tiers...")
    
    const tiers = [
        { payAmount: "1000", bonusAmount: "0", label: "Starter", gradient: "from-coral-500 to-amber-500" },
        { payAmount: "1600", bonusAmount: "300", label: "Pro", gradient: "from-blue-500 to-cyan-500" },
        { payAmount: "2100", bonusAmount: "400", label: "Elite", gradient: "from-purple-500 to-pink-500" },
        { payAmount: "2500", bonusAmount: "500", label: "Master", gradient: "from-emerald-500 to-teal-500" },
        { payAmount: "3000", bonusAmount: "1000", label: "Champion", gradient: "from-indigo-500 to-purple-500" },
        { payAmount: "5000", bonusAmount: "3000", label: "Legend", gradient: "from-amber-400 to-yellow-600" },
    ]

    for (const tier of tiers) {
        const existing = await db.query.giftCardBonusConfigs.findFirst({
            where: eq(giftCardBonusConfigs.payAmount, tier.payAmount)
        })

        if (!existing) {
            await db.insert(giftCardBonusConfigs).values(tier)
            console.log(`✅ Added ${tier.label} (Pay ${tier.payAmount}, Bonus ${tier.bonusAmount})`)
        } else {
            console.log(`⏩ Skipping ${tier.label} (already exists)`)
        }
    }

    console.log("✨ Seeding complete!")
    process.exit(0)
}

seedBonusConfigs().catch(err => {
    console.error("❌ Seeding failed:", err)
    process.exit(1)
})
