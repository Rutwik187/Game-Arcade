import { create } from "zustand";

interface BookingState {
  activityId: string | null;
  date: Date | null;
  timeSlot: string | null;
  players: number;
  guestInitials: { firstName: string; lastName: string; email: string; phone: string };
  setActivityDetails: (activityId: string, date: Date, timeSlot: string, players: number) => void;
  setGuestDetails: (details: { firstName: string; lastName: string; email: string; phone: string }) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  activityId: null,
  date: null,
  timeSlot: null,
  players: 1,
  guestInitials: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  },
  setActivityDetails: (activityId, date, timeSlot, players) => 
    set({ activityId, date, timeSlot, players }),
  setGuestDetails: (guestInitials) => 
    set({ guestInitials }),
  reset: () => 
    set({
      activityId: null,
      date: null,
      timeSlot: null,
      players: 1,
      guestInitials: { firstName: "", lastName: "", email: "", phone: "" },
    }),
}));
