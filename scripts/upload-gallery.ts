import { createClient } from '@sanity/client';
import fs from 'fs';
import path from 'path';
import * as dotenv from 'dotenv';

// Load .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

// Initialize the Sanity client
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const PHOTOS_DIR = path.join(process.cwd(), 'public', 'photos');

async function uploadImages() {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    console.error('Error: SANITY_API_WRITE_TOKEN is missing in .env.local');
    process.exit(1);
  }

  const categories = ['arcade', 'bowling', 'carnival', 'go-karting', 'paintball'];

  for (const category of categories) {
    const categoryPath = path.join(PHOTOS_DIR, category);
    
    if (!fs.existsSync(categoryPath)) {
      console.warn(`Warning: Category directory not found: ${categoryPath}`);
      continue;
    }

    const files = fs.readdirSync(categoryPath);
    
    for (const file of files) {
      if (file.startsWith('.') || !file.match(/\.(jpg|jpeg|png|webp|avif|gif)$/i)) {
        continue;
      }

      const filePath = path.join(categoryPath, file);
      console.log(`Uploading ${file} in category ${category}...`);
      
      try {
        // Read file
        const buffer = fs.readFileSync(filePath);
        
        // Generate placeholder title from filename (remove extension and replace hyphens/underscores)
        const title = file
          .replace(/\.[^/.]+$/, "")
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
        
        // Upload image asset
        const asset = await client.assets.upload('image', buffer, {
          filename: file,
        });

        // Create galleryImage document
        const doc = {
          _type: 'galleryImage',
          title: title,
          description: `A memorable moment from our ${category} section at High Octane!`,
          category: category,
          image: {
            _type: 'image',
            asset: {
              _type: "reference",
              _ref: asset._id
            }
          }
        };

        const createdDoc = await client.create(doc);
        console.log(`✅ Created document: ${createdDoc._id}`);
      } catch (error) {
        console.error(`❌ Error uploading ${file}:`, error);
      }
    }
  }

  console.log('🎉 Upload complete!');
}

uploadImages();
