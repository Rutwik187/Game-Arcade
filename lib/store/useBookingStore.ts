import { create } from "zustand";

interface BookingState {
  activityId: string | null;
  date: Date | null;
  pricingOptionId: string | null;
  pricingLabel: string | null;
  players: number;
  guestInitials: { firstName: string; lastName: string; email: string; phone: string };
  setActivityDetails: (activityId: string, date: Date, pricingOptionId: string, pricingLabel: string, players: number) => void;
  setGuestDetails: (details: { firstName: string; lastName: string; email: string; phone: string }) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  activityId: null,
  date: null,
  pricingOptionId: null,
  pricingLabel: null,
  players: 1,
  guestInitials: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  },
  setActivityDetails: (activityId, date, pricingOptionId, pricingLabel, players) => 
    set({ activityId, date, pricingOptionId, pricingLabel, players }),
  setGuestDetails: (guestInitials) => 
    set({ guestInitials }),
  reset: () => 
    set({
      activityId: null,
      date: null,
      pricingOptionId: null,
      pricingLabel: null,
      players: 1,
      guestInitials: { firstName: "", lastName: "", email: "", phone: "" },
    }),
}));
