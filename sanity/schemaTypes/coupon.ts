import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";

export default defineType({
  name: "coupon",
  title: "Coupon",
  type: "document",
  icon: TagIcon,
  groups: [
    { name: "details", title: "Coupon Details", default: true },
    { name: "discount", title: "Discount Rules" },
    { name: "display", title: "Homepage Display" },
  ],
  fields: [
    // ── Basic Info ────────────────────────────────────────────────────────────
    defineField({
      name: "code",
      title: "Coupon Code",
      type: "string",
      group: "details",
      description: "The code users enter at checkout (e.g. SUMMER20). Will be auto-uppercased.",
      validation: (Rule) =>
        Rule.required()
          .min(3)
          .max(20)
          .regex(/^[A-Z0-9_-]+$/, { name: "uppercase alphanumeric", invert: false })
          .error("Code must be uppercase letters, numbers, hyphens or underscores (3-20 chars)."),
    }),
    defineField({
      name: "title",
      title: "Offer Title",
      type: "string",
      group: "details",
      description: "Short, punchy offer title shown on the homepage banner (e.g. '20% Off Summer Special').",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      group: "details",
      description: "Longer description shown on the homepage banner card.",
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: "isActive",
      title: "Active",
      type: "boolean",
      group: "details",
      description: "Toggle this off to deactivate the coupon immediately. It will no longer be redeemable at checkout.",
      initialValue: true,
    }),
    defineField({
      name: "expiresAt",
      title: "Expiry Date & Time",
      type: "datetime",
      group: "details",
      description: "Leave blank for no expiry.",
      options: { dateFormat: "YYYY-MM-DD", timeFormat: "HH:mm" },
    }),

    // ── Discount Rules ────────────────────────────────────────────────────────
    defineField({
      name: "discountType",
      title: "Discount Type",
      type: "string",
      group: "discount",
      options: {
        list: [
          { title: "Percentage (%)", value: "percentage" },
          { title: "Fixed Amount (₹)", value: "fixed" },
        ],
        layout: "radio",
      },
      initialValue: "percentage",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "discountValue",
      title: "Discount Value",
      type: "number",
      group: "discount",
      description: "Enter a percentage (e.g. 20 for 20%) or a fixed rupee amount (e.g. 200 for ₹200).",
      validation: (Rule) =>
        Rule.required()
          .positive()
          .custom((value, context) => {
            const parent = context.parent as { discountType?: string };
            if (parent?.discountType === "percentage" && value !== undefined && value > 100) {
              return "Percentage discount cannot exceed 100%.";
            }
            return true;
          }),
    }),
    defineField({
      name: "maxDiscount",
      title: "Maximum Discount (₹)",
      type: "number",
      group: "discount",
      description: "Only applicable for percentage-based coupons. Caps the maximum rupee discount applied.",
      hidden: ({ parent }) => parent?.discountType !== "percentage",
      validation: (Rule) => Rule.positive().error("Max discount must be a positive amount."),
    }),
    defineField({
      name: "minOrderAmount",
      title: "Minimum Order Amount (₹)",
      type: "number",
      group: "discount",
      description: "The cart total must be at least this amount for the coupon to be valid. Leave blank for no minimum.",
      validation: (Rule) => Rule.positive().error("Minimum order amount must be positive."),
    }),

    // ── Homepage Display ──────────────────────────────────────────────────────
    defineField({
      name: "showOnHomepage",
      title: "Show on Homepage",
      type: "boolean",
      group: "display",
      description: "Display this coupon as a promotional banner on the homepage (only when the global Coupon Settings are enabled).",
      initialValue: true,
    }),
    defineField({
      name: "bannerImage",
      title: "Banner Image",
      type: "image",
      group: "display",
      description: "Image displayed behind the coupon banner card on the homepage.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "string",
          description: "Describe the image for screen readers.",
        }),
      ],
    }),
    defineField({
      name: "accentColor",
      title: "Accent Color",
      type: "string",
      group: "display",
      description: "Optional hex color (e.g. #FF6B35) used for the banner card gradient overlay.",
      validation: (Rule) =>
        Rule.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, {
          name: "hex color",
          invert: false,
        }).warning("Must be a valid hex color like #FF6B35."),
    }),
  ],

  preview: {
    select: {
      title: "title",
      code: "code",
      discountType: "discountType",
      discountValue: "discountValue",
      isActive: "isActive",
      media: "bannerImage",
    },
    prepare({ title, code, discountType, discountValue, isActive, media }) {
      const discount =
        discountType === "percentage"
          ? `${discountValue}% off`
          : `₹${discountValue} off`;
      return {
        title: title || code,
        subtitle: `${code} · ${discount} · ${isActive ? "✅ Active" : "❌ Inactive"}`,
        media,
      };
    },
  },

  orderings: [
    { title: "Newest First", name: "createdAtDesc", by: [{ field: "_createdAt", direction: "desc" }] },
    { title: "Code A→Z", name: "codeAsc", by: [{ field: "code", direction: "asc" }] },
  ],
});
