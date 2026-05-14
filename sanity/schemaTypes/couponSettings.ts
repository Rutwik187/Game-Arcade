import { defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons";

export default defineType({
  name: "couponSettings",
  title: "Coupon Settings",
  type: "document",
  icon: CogIcon,
  // This is a singleton – only one document of this type should ever exist.
  // The structure.ts enforces this by not allowing creation of new documents.
  fields: [
    defineField({
      name: "enableCoupons",
      title: "Enable Coupons Section on Homepage",
      type: "boolean",
      description:
        "When OFF, the entire Coupons & Offers section is hidden from the homepage, regardless of individual coupon settings.",
      initialValue: true,
    }),
    defineField({
      name: "sectionTitle",
      title: "Section Title",
      type: "string",
      description: "Heading displayed above the coupon banners on the homepage.",
      initialValue: "Exclusive Offers",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "sectionSubtitle",
      title: "Section Subtitle",
      type: "text",
      rows: 2,
      description: "Supporting text displayed below the heading.",
      initialValue: "Use these promo codes at checkout to unlock special discounts.",
      validation: (Rule) => Rule.max(160),
    }),
  ],

  preview: {
    select: {
      enabled: "enableCoupons",
      title: "sectionTitle",
    },
    prepare({ enabled, title }) {
      return {
        title: "Coupon Settings",
        subtitle: `Section: "${title}" · ${enabled ? "✅ Visible" : "❌ Hidden"}`,
      };
    },
  },
});
