ALTER TABLE "combos" ADD COLUMN "bundle_spec" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "combo_id" uuid;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_combo_id_combos_id_fk" FOREIGN KEY ("combo_id") REFERENCES "public"."combos"("id") ON DELETE set null ON UPDATE no action;
