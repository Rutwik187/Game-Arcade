import { z } from "zod";

export const comboBundleLineSchema = z.object({
  activitySlug: z.string().min(1),
  pricingOptionId: z.string().uuid(),
});

export type ComboBundleLine = z.infer<typeof comboBundleLineSchema>;

export function parseBundleSpec(raw: string | null | undefined): ComboBundleLine[] {
  if (raw == null || raw === "") return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: ComboBundleLine[] = []
    for (const row of parsed) {
      const r = comboBundleLineSchema.safeParse(row)
      if (r.success) out.push(r.data)
    }
    return out
  } catch {
    return [];
  }
}
