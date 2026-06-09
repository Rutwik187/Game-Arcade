import type { StructureResolver } from "sanity/structure";

// Singleton document ID for coupon settings
const COUPON_SETTINGS_ID = "couponSettings";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      // Regular document types (auto-listed)
      S.documentTypeListItem("post").title("Posts"),
      S.documentTypeListItem("galleryImage").title("Gallery Images"),
      S.documentTypeListItem("activityImage").title("Activity Images"),
      S.documentTypeListItem("coupon").title("Coupons"),

      S.divider(),

      // Settings (singleton)
      S.listItem()
        .title("Coupon Settings")
        .icon(() => "⚙️")
        .child(
          S.document()
            .schemaType("couponSettings")
            .documentId(COUPON_SETTINGS_ID)
            .title("Coupon Settings")
        ),
    ]);
