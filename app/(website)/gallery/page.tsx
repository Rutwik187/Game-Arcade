import { Metadata } from "next"
import { getGalleryImages } from "@/lib/sanity/fetch"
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

export const revalidate = 60; // Revalidate every 60 seconds

export default async function GalleryPage() {
  const images = await getGalleryImages();
  
  if (!images || images.length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center bg-background text-foreground text-center px-4">
        <h1 className="text-4xl font-display font-black uppercase mb-4">Our Gallery</h1>
        <p className="text-muted-foreground">Gallery is currently empty. Check back soon for exciting moments!</p>
      </div>
    );
  }

  // Group images by category
  const imagesByCategory = images.reduce((acc: Record<string, ImageItem[]>, img: any) => {
    const category = img.category || 'other';
    if (!acc[category]) {
      acc[category] = [];
    }
    
    // Create an alternating span pattern for the bento layout
    const idx = acc[category].length;
    let spanClass = "";
    if (idx % 5 === 0 || idx % 5 === 3) {
      spanClass = "md:w-[30rem]"; // Wider image
    }
    
    acc[category].push({
      id: img._id,
      title: img.title || "Gallery Moment",
      desc: img.description || "",
      url: img.url,
      span: spanClass
    });
    
    return acc;
  }, {});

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
