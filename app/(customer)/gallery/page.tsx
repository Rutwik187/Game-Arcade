import { Metadata } from "next"
import { getGalleryImages, getActivityImages } from "@/lib/sanity/fetch"
import { InteractiveImageBentoGallery, type ImageItem } from "@/components/ui/bento-gallery"

export const metadata: Metadata = {
  title: "Gallery | High Octane Sports",
  description: "Explore our thrilling activities and moments at High Octane Sports through our interactive gallery.",
}

const CATEGORY_DETAILS: Record<string, { title: string; description: string }> = {
  "arcade": {
    title: "Arcade Games",
    description: "Immerse yourself in our state-of-the-art arcade area featuring the latest games and retro classics."
  },
  "bowling": {
    title: "Bowling Alley",
    description: "Experience premium bowling lanes perfect for family fun or competitive play."
  },
  "carnival": {
    title: "Carnival Section",
    description: "Step right up! Enjoy classic carnival games and win exciting prizes."
  },
  "go-karting": {
    title: "Go-Karting Track",
    description: "Feel the rush of adrenaline on our high-speed indoor go-karting circuit."
  },
  "paintball": {
    title: "Paintball Arena",
    description: "Gear up for action-packed paintball battles in our custom-designed arena."
  }
}

export const revalidate = 60;

export default async function GalleryPage() {
  // Fetch both data sources in parallel
  const [galleryImages, activityImagesRaw] = await Promise.all([
    getGalleryImages(),
    getActivityImages(),
  ]);

  // Build a combined map: category → ImageItem[]
  const imagesByCategory: Record<string, ImageItem[]> = {};

  // 1. Add existing galleryImage documents
  if (galleryImages && galleryImages.length > 0) {
    for (const img of galleryImages as any[]) {
      const category = img.category || "other";
      if (!imagesByCategory[category]) {
        imagesByCategory[category] = [];
      }

      const idx = imagesByCategory[category].length;
      let spanClass = "";
      if (idx % 5 === 0 || idx % 5 === 3) {
        spanClass = "md:w-[30rem]";
      }

      imagesByCategory[category].push({
        id: img._id,
        title: img.title || "Gallery Moment",
        desc: img.description || "",
        url: img.url,
        span: spanClass,
      });
    }
  }

  // 2. Merge in activity gallery images (primary + gallery items)
  if (activityImagesRaw && (activityImagesRaw as any[]).length > 0) {
    for (const actImg of activityImagesRaw as any[]) {
      const category = actImg.activitySlug || "other";
      if (!imagesByCategory[category]) {
        imagesByCategory[category] = [];
      }

      // Track existing URLs to avoid duplicates
      const existingUrls = new Set(imagesByCategory[category].map((i) => i.url));

      // Add primary image if not already present
      if (actImg.primaryImageUrl && !existingUrls.has(actImg.primaryImageUrl)) {
        const idx = imagesByCategory[category].length;
        let spanClass = "";
        if (idx % 5 === 0 || idx % 5 === 3) {
          spanClass = "md:w-[30rem]";
        }

        imagesByCategory[category].push({
          id: `act-primary-${actImg.activitySlug}`,
          title: actImg.activityName || "Activity",
          desc: `${actImg.activityName} at High Octane Sports`,
          url: actImg.primaryImageUrl,
          span: spanClass,
        });
        existingUrls.add(actImg.primaryImageUrl);
      }

      // Add gallery images
      if (actImg.gallery && actImg.gallery.length > 0) {
        for (const galleryItem of actImg.gallery) {
          if (galleryItem.url && !existingUrls.has(galleryItem.url)) {
            const idx = imagesByCategory[category].length;
            let spanClass = "";
            if (idx % 5 === 0 || idx % 5 === 3) {
              spanClass = "md:w-[30rem]";
            }

            imagesByCategory[category].push({
              id: `act-gallery-${actImg.activitySlug}-${idx}`,
              title: galleryItem.caption || actImg.activityName || "Gallery Moment",
              desc: galleryItem.caption || `Captured at ${actImg.activityName}`,
              url: galleryItem.url,
              span: spanClass,
            });
            existingUrls.add(galleryItem.url);
          }
        }
      }
    }
  }

  // Empty state
  if (Object.keys(imagesByCategory).length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center bg-background text-foreground text-center px-4">
        <h1 className="text-4xl font-display font-black uppercase mb-4">Our Gallery</h1>
        <p className="text-muted-foreground">Gallery is currently empty. Check back soon for exciting moments!</p>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-6 mb-12">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-display text-5xl md:text-7xl font-black tracking-tightest text-foreground uppercase leading-[1.1] mb-6">
            Action <span className="text-primary">Captured</span>
          </h1>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Take a visual tour through High Octane Sports. Explore the vibrant energy, adrenaline-pumping action, and memorable moments captured across all our attractions.
          </p>
        </div>
      </div>

      <div className="flex flex-col">
        {Object.entries(imagesByCategory).map(([category, items]) => {
          const details = CATEGORY_DETAILS[category.toLowerCase()] || {
            title: category.charAt(0).toUpperCase() + category.slice(1),
            description: `Explore the exciting moments from our ${category} section.`
          };

          return (
            <InteractiveImageBentoGallery
              key={category}
              title={details.title}
              description={details.description}
              imageItems={items as ImageItem[]}
              className="border-b border-border/10 last:border-0"
            />
          );
        })}
      </div>
    </div>
  )
}
