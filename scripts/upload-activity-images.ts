/**
 * Upload Activity Images to Sanity
 *
 * Creates one `activityImage` document per activity category. For each category:
 *  - The file containing "primary" in its name becomes `primaryImage`
 *  - All other images become `gallery[]` entries
 *
 * Usage:
 *   npx tsx scripts/upload-activity-images.ts
 *
 * Idempotent: skips categories that already have an activityImage document.
 */

import { createClient } from "@sanity/client";
import fs from "fs";
import path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");

/** Maps the folder name in /public/photos/ to activityImage field values. */
const CATEGORY_CONFIG: Record<
  string,
  { slug: string; name: string }
> = {
  "go-karting": { slug: "go-karting", name: "Go-Karting" },
  bowling: { slug: "bowling", name: "Cosmic Bowling" },
  paintball: { slug: "paintball", name: "Tactical Paintball" },
  arcade: { slug: "arcade", name: "FEC Area" },
  carnival: { slug: "carnival", name: "Happy Hippo Carnival" },
};

const IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|webp|avif|gif)$/i;

function isPrimaryImage(filename: string): boolean {
  return filename.toLowerCase().includes("primary");
}

function humanize(filename: string): string {
  return filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Upload with retry — handles transient 502/503 from Sanity API. */
async function uploadAsset(
  filePath: string,
  maxRetries = 3,
): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const asset = await client.assets.upload("image", buffer, {
        filename: path.basename(filePath),
      });
      return asset._id;
    } catch (err: any) {
      const status = err?.statusCode ?? err?.response?.statusCode;
      if (attempt < maxRetries && (status === 502 || status === 503)) {
        const delay = 2000 * attempt;
        console.log(
          `  ⏳ Retry ${attempt}/${maxRetries} for ${path.basename(filePath)} after ${delay}ms...`,
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw err;
    }
  }
  throw new Error(`Failed to upload ${filePath} after ${maxRetries} retries`);
}

async function activityImageExists(slug: string): Promise<boolean> {
  const count = await client.fetch<number>(
    `count(*[_type == "activityImage" && activitySlug == $slug])`,
    { slug },
  );
  return count > 0;
}

async function run() {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    console.error("❌ SANITY_API_WRITE_TOKEN is missing in .env.local");
    process.exit(1);
  }

  console.log("🚀 Starting activity image upload...\n");

  const folders = Object.keys(CATEGORY_CONFIG);

  for (const folder of folders) {
    const config = CATEGORY_CONFIG[folder];
    const categoryPath = path.join(PHOTOS_DIR, folder);

    if (!fs.existsSync(categoryPath)) {
      console.warn(`⚠️  Directory not found: ${categoryPath} — skipping`);
      continue;
    }

    // Check idempotency
    if (await activityImageExists(config.slug)) {
      console.log(
        `⏭️  "${config.name}" already exists in Sanity — skipping`,
      );
      continue;
    }

    const files = fs
      .readdirSync(categoryPath)
      .filter((f) => !f.startsWith(".") && IMAGE_EXTENSIONS.test(f));

    if (files.length === 0) {
      console.warn(`⚠️  No images found in ${categoryPath} — skipping`);
      continue;
    }

    console.log(`📂 Processing "${config.name}" (${files.length} files)...`);

    // Separate primary from gallery
    const primaryFile = files.find(isPrimaryImage);
    const galleryFiles = files.filter((f) => !isPrimaryImage(f));

    // Upload primary image
    let primaryAssetId: string | null = null;
    if (primaryFile) {
      console.log(`  🖼️  Uploading primary: ${primaryFile}`);
      primaryAssetId = await uploadAsset(path.join(categoryPath, primaryFile));
    } else {
      // Fall back to first image if no explicit primary
      console.log(
        `  ⚠️  No primary image found — using ${files[0]} as primary`,
      );
      primaryAssetId = await uploadAsset(path.join(categoryPath, files[0]));
      // Remove from gallery list to avoid duplication
      const idx = galleryFiles.indexOf(files[0]);
      if (idx !== -1) galleryFiles.splice(idx, 1);
    }

    // Upload gallery images
    const galleryRefs: Array<{
      _type: string;
      _key: string;
      asset: { _type: string; _ref: string };
      caption?: string;
    }> = [];

    for (const file of galleryFiles) {
      console.log(`  🖼️  Uploading gallery: ${file}`);
      const assetId = await uploadAsset(path.join(categoryPath, file));
      galleryRefs.push({
        _type: "image",
        _key: file.replace(/[^a-zA-Z0-9]/g, ""),
        asset: { _type: "reference", _ref: assetId },
        caption: humanize(file),
      });
    }

    // Create the activityImage document
    const doc = {
      _type: "activityImage",
      activitySlug: config.slug,
      activityName: config.name,
      primaryImage: {
        _type: "image",
        asset: { _type: "reference", _ref: primaryAssetId },
      },
      gallery: galleryRefs.length > 0 ? galleryRefs : undefined,
    };

    const created = await client.create(doc);
    console.log(`  ✅ Created activityImage: ${created._id}\n`);
  }

  console.log("🎉 Activity image upload complete!");
}

run().catch((err) => {
  console.error("💥 Fatal error:", err);
  process.exit(1);
});
