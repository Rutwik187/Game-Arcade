/**
 * Gift Card Configuration and Constants
 */

export const GIFT_CARD_PRESETS = [
  { payAmount: 1000, bonusAmount: 0, label: "Starter", gradient: "from-coral-500 to-amber-500" },
  { payAmount: 1600, bonusAmount: 300, label: "Pro", gradient: "from-blue-500 to-cyan-500" },
  { payAmount: 2100, bonusAmount: 400, label: "Elite", gradient: "from-purple-500 to-pink-500" },
  { payAmount: 2500, bonusAmount: 500, label: "Silver", gradient: "from-emerald-500 to-teal-500" },
  { payAmount: 3000, bonusAmount: 1000, label: "Gold", gradient: "from-indigo-500 to-purple-500" },
  { payAmount: 5000, bonusAmount: 3000, label: "Legend", gradient: "from-amber-400 to-yellow-600" },
];

export const GIFT_CARD_TERMS = [
  "Card is not applicable on paintball and go kart, Bonus is not applicable on paintball, go kart, multiplayer, fx 1 and Ninja cut game",
  "This Card Cannot Be Exchanged For Cash, Transfer Or Sale",
  "High Octane Is Not Responsible For Lost, Stolen Or Damaged Card.",
  "This Is Not A Credit Card.",
  "This Card Is Valid For 12 Month From Last Use, Cash Balance / Bonus Balance / E Tickets Loaded In This Card Are Not Refundable & Will Expire In 12 Months If Not Used.",
  "This card can be used for activity bookings and for recharging arcade game cards at the park.",
  "Kindly Retain Your Card Replacement Charges Will Be Applicable To Make A New Card.",
  "This Card Is The Property Of High Octane",
];

export const GIFT_CARD_RESTRICTIONS = {
  nonApplicableTypes: ["go_karting", "paintball"] as const,
  disclaimer: "Gift cards are not applicable for Go-Karting and Paintball activities.",
};

export function comboHasGiftCardRestrictedActivity(activityTypes: string[]): boolean {
  const set = new Set(GIFT_CARD_RESTRICTIONS.nonApplicableTypes);
  return activityTypes.some((t) => set.has(t as (typeof GIFT_CARD_RESTRICTIONS.nonApplicableTypes)[number]));
}
