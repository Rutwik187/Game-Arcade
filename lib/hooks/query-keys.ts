export const queryKeys = {
  activities:       ()                                    => ["activities"]                    as const,
  activity:         (slug: string)                        => ["activities", slug]               as const,
  availability:     (activityId: string, date: string)    => ["availability", activityId, date] as const,
  booking:          (id: string)                          => ["bookings", id]                   as const,
  adminBookings:    (filters: Record<string, unknown>)    => ["admin", "bookings", filters]     as const,
  dashboard:        ()                                    => ["admin", "dashboard"]             as const,
  pricing:          (activityId: string)                  => ["admin", "pricing", activityId]   as const,
  adminSlots:       (activityId: string, date?: string)   => ["admin", "slots", activityId, date] as const,
  adminGiftCards:   (filters: Record<string, unknown>)    => ["admin", "gift-cards", filters]   as const,
  reports:          (params: Record<string, unknown>)     => ["admin", "reports", params]       as const,
  combos:           ()                                    => ["combos"]                         as const,
}
