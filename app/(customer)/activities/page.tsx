"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ActivityCard } from "@/components/activity/activity-card";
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

  const activitiesData = (activities as unknown as any[]) || [];

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border/10 pt-20 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-4"
          >
            <h1 className="font-display font-black text-5xl md:text-7xl uppercase text-foreground">
              Choose Your <span className="text-primary">Thrill</span>
            </h1>
            <p className="font-body text-muted-foreground max-w-2xl text-lg">
              From high-speed tracks to strategic combat, explore all the heart-pumping activities waiting for you at High Octane.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 mt-12 w-full">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="bg-background-secondary border border-border/10 mb-8 h-12">
            <TabsTrigger
              value="all"
              className="font-display uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs md:text-sm px-4 md:px-8"
            >
              All Activities
            </TabsTrigger>
            <TabsTrigger
              value="racing"
              className="font-display uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs md:text-sm px-4 md:px-8"
            >
              Racing
            </TabsTrigger>
            <TabsTrigger
              value="combat"
              className="font-display uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs md:text-sm px-4 md:px-8"
            >
              Combat
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData.map((activity) => (
                <motion.div key={activity.id} variants={fadeUp}>
                  <ActivityCard
                    activity={{
                      id: activity.id,
                      title: activity.name,
                      slug: activity.slug,
                      price: `₹${activity.pricing?.[0]?.pricePerPerson || '0'}`,
                      image: activity.image || "",
                      duration: `${activity.durationMin} Mins`,
                      capacity: `${activity.minPlayers}-${activity.maxPlayers} Players`,
                      isFullyBooked: false,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="racing" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData.filter(a => a.type === "go_karting").map((activity) => (
                <motion.div key={activity.id} variants={fadeUp}>
                  <ActivityCard
                    activity={{
                      id: activity.id,
                      title: activity.name,
                      slug: activity.slug,
                      price: `₹${activity.pricing?.[0]?.pricePerPerson || '0'}`,
                      image: activity.image || "",
                      duration: `${activity.durationMin} Mins`,
                      capacity: `${activity.minPlayers}-${activity.maxPlayers} Players`,
                      isFullyBooked: false,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="combat" className="mt-0 outline-none">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {activitiesData.filter(a => a.type === "paintball").map((activity) => (
                <motion.div key={activity.id} variants={fadeUp}>
                  <ActivityCard
                    activity={{
                      id: activity.id,
                      title: activity.name,
                      slug: activity.slug,
                      price: `₹${activity.pricing?.[0]?.pricePerPerson || '0'}`,
                      image: activity.image || "",
                      duration: `${activity.durationMin} Mins`,
                      capacity: `${activity.minPlayers}-${activity.maxPlayers} Players`,
                      isFullyBooked: false,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
