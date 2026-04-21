"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ActivityCard } from "@/components/activity/activity-card";
import { ComboEntryCard } from "@/components/combo/combo-entry-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useActivities } from "@/lib/hooks/use-activities";
import { Loader2 } from "lucide-react";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function ActivitiesPage() {
  const { data: activities, isLoading } = useActivities();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  let activitiesData = (activities as unknown as any[]) || [];
  activitiesData = activitiesData
    .filter((a: any) => !(a.name && a.name.toLowerCase().includes("laser tag")))
    .map((a: any) => {
      if (
        a.name &&
        (a.name.toLowerCase().includes("vr multiplayer") ||
          a.name.toLowerCase() === "vr gaming" ||
          a.name.toLowerCase().includes("multiplayer arena"))
      ) {
        return { ...a, name: "FEC Area" };
      }
      return a;
    });

  const getActivityDisplayData = (activity: any) => {
    let duration = `${activity.durationMin} Mins`;
    let capacity = `${activity.minPlayers}-${activity.maxPlayers} Players`;

    if (activity.slug === "cosmic-bowling" || (activity.name && activity.name.toLowerCase().includes("bowl"))) {
      duration = "";
    } else if (activity.slug === "tactical-paintball" || (activity.name && activity.name.toLowerCase().includes("paintball"))) {
      duration = "";
    } else if (activity.slug === "pro-go-karting" || (activity.name && activity.name.toLowerCase().includes("kart"))) {
      capacity = "";
    }

    return { duration, capacity };
  };

  const renderComboCard = (tab: string) => (
    <motion.div key={`combo-entry-${tab}`} variants={fadeUp}>
      <ComboEntryCard />
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header */}
      <div className="bg-background-secondary border-b border-secondary/10 pt-8 md:pt-12 pb-10 md:pb-14 px-4 sm:px-6 relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-1/3 h-full bg-secondary/10 pointer-events-none"
          style={{ clipPath: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div className="absolute inset-0 sport-texture opacity-[0.03] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-4"
          >
            <span className="badge-sport badge-blue w-fit shadow-sm shadow-secondary/10">⚡ All Experiences</span>
            <h1 className="font-display text-3xl sm:text-5xl md:text-7xl text-foreground tracking-wide uppercase">
              PICK YOUR <span className="text-secondary">ADRENALINE</span>
            </h1>
            <p className="font-body text-muted-foreground max-w-2xl text-lg mt-2">
              From high-speed tracks to strategic combat, explore all the heart-pumping activities waiting for you at High Octane.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 md:mt-12 w-full">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="bg-white border border-secondary/20 shadow-sm mb-6 md:mb-10 h-11 md:h-14 p-1 rounded-none w-full sm:w-auto inline-flex overflow-x-auto justify-start sm:justify-center no-scrollbar">
            <TabsTrigger
              value="all"
              className="font-display tracking-wider data-[state=active]:bg-secondary data-[state=active]:text-white text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8 rounded-none h-full"
            >
              All Activities
            </TabsTrigger>
            <TabsTrigger
              value="racing"
              className="font-display tracking-wider data-[state=active]:bg-secondary data-[state=active]:text-white text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8 rounded-none h-full"
            >
              Racing
            </TabsTrigger>
            <TabsTrigger
              value="combat"
              className="font-display tracking-wider data-[state=active]:bg-secondary data-[state=active]:text-white text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8 rounded-none h-full"
            >
              Combat
            </TabsTrigger>
            <TabsTrigger
              value="family"
              className="font-display tracking-wider data-[state=active]:bg-secondary data-[state=active]:text-white text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8 rounded-none h-full"
            >
              Family
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            >
              {activitiesData.map((activity) => (
                <motion.div key={activity.id} variants={fadeUp}>
                  <ActivityCard
                    activity={{
                      id: activity.id,
                      title: activity.name,
                      slug: activity.slug,
                      type: activity.type,
                      price: `₹${activity.gamePricing?.[0]?.price || "0"}`,
                      image: activity.image || "",
                      duration: getActivityDisplayData(activity).duration,
                      capacity: getActivityDisplayData(activity).capacity,
                      isFullyBooked: false,
                    }}
                  />
                </motion.div>
              ))}
              {renderComboCard("all")}
            </motion.div>
          </TabsContent>

          <TabsContent value="racing" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData
                .filter((a) => a.type === "go_karting")
                .map((activity) => (
                  <motion.div key={activity.id} variants={fadeUp}>
                    <ActivityCard
                      activity={{
                        id: activity.id,
                        title: activity.name,
                        slug: activity.slug,
                        type: activity.type,
                        price: `₹${activity.gamePricing?.[0]?.price || "0"}`,
                        image: activity.image || "",
                        duration: getActivityDisplayData(activity).duration,
                        capacity: getActivityDisplayData(activity).capacity,
                        isFullyBooked: false,
                      }}
                    />
                  </motion.div>
                ))}
              {renderComboCard("racing")}
            </motion.div>
          </TabsContent>

          <TabsContent value="combat" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData
                .filter((a) => a.type === "paintball")
                .map((activity) => (
                  <motion.div key={activity.id} variants={fadeUp}>
                    <ActivityCard
                      activity={{
                        id: activity.id,
                        title: activity.name,
                        slug: activity.slug,
                        type: activity.type,
                        price: `₹${activity.gamePricing?.[0]?.price || "0"}`,
                        image: activity.image || "",
                        duration: getActivityDisplayData(activity).duration,
                        capacity: getActivityDisplayData(activity).capacity,
                        isFullyBooked: false,
                      }}
                    />
                  </motion.div>
                ))}
              {renderComboCard("combat")}
            </motion.div>
          </TabsContent>

          <TabsContent value="family" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData
                .filter((a) => a.type === "carnival" || a.type === "vr_multiplayer" || a.type === "arcade")
                .map((activity) => (
                  <motion.div key={activity.id} variants={fadeUp}>
                    <ActivityCard
                      activity={{
                        id: activity.id,
                        title: activity.name,
                        slug: activity.slug,
                        type: activity.type,
                        price: `₹${activity.gamePricing?.[0]?.price || "0"}`,
                        image: activity.image || "",
                        duration: getActivityDisplayData(activity).duration,
                        capacity: getActivityDisplayData(activity).capacity,
                        isFullyBooked: false,
                      }}
                    />
                  </motion.div>
                ))}
              {renderComboCard("family")}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
