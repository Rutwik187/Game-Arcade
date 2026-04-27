import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import { GIFT_CARD_RESTRICTIONS } from "@/lib/constants/gift-cards";

export interface CartItem {
  id: string;
  activityId: string;
  activityName: string;
  activityType: string;
  pricingOptionId: string;
  pricingLabel: string;
  pricingType: "per_person" | "per_package" | "per_laps" | "per_minutes";
  unitPrice: number;
  players: number;
  date: Date;
  subtotal: number;
}

export interface ComboCartItem {
  id: string;
  comboId: string;
  comboName: string;
  playerCount: number;
  date: Date;
  unitPrice: number; 
  subtotal: number;
  lines: {
    activityName: string;
    packageLabel: string;
    activityType: string;
  }[];
}

interface CartState {
  items: CartItem[];
  comboItems: ComboCartItem[];
  guest: { 
    firstName: string; 
    lastName: string; 
    email: string; 
    phone: string 
  };
  couponCode: string | null;
  couponDiscount: number;
  giftCardCode: string | null;
  giftCardDiscount: number;

  // Actions
  addItem: (item: Omit<CartItem, "id" | "subtotal">) => void;
  removeItem: (id: string) => void;
  updateItemPlayers: (id: string, players: number) => void;
  updateItemDate: (id: string, date: Date) => void;

  addComboItem: (item: Omit<ComboCartItem, "id" | "subtotal">) => void;
  removeComboItem: (id: string) => void;
  updateComboItemPlayers: (id: string, playerCount: number) => void;
  updateComboItemDate: (id: string, date: Date) => void;

  setGuest: (guest: CartState["guest"]) => void;
  setCoupon: (code: string | null, discount: number) => void;
  setGiftCard: (code: string | null, discount: number) => void;
  
  getSubtotal: () => number;
  getGiftCardApplicableSubtotal: () => number;
  getTotal: () => number;
  clearCart: () => void;
  reset: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      comboItems: [],
      guest: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      couponCode: null,
      couponDiscount: 0,
      giftCardCode: null,
      giftCardDiscount: 0,

      addItem: (item) => {
        const isMultipliable = ["per_person", "per_laps", "per_minutes", "per_package"].includes(item.pricingType);
        const subtotal = isMultipliable 
          ? item.unitPrice * item.players 
          : item.unitPrice;
        
        const newItem: CartItem = {
          ...item,
          id: nanoid(),
          subtotal,
        };
        
        set((state) => ({
          items: [...state.items, newItem],
        }));
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateItemPlayers: (id, players) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === id) {
              const isMultipliable = ["per_person", "per_laps", "per_minutes", "per_package"].includes(item.pricingType);
              const subtotal = isMultipliable 
                ? item.unitPrice * players 
                : item.unitPrice;
              return { ...item, players, subtotal };
            }
            return item;
          }),
        }));
      },

      updateItemDate: (id, date) => {
        set((state) => ({
          items: state.items.map((item) => 
            item.id === id ? { ...item, date } : item
          ),
        }));
      },

      setGuest: (guest) => set({ guest }),

      setCoupon: (code, discountValue) => {
        set({ couponCode: code, couponDiscount: discountValue });
      },

      setGiftCard: (code, discountValue) => {
        set({ giftCardCode: code, giftCardDiscount: discountValue });
      },

      addComboItem: (item) => {
        const newItem: ComboCartItem = {
          ...item,
          id: nanoid(),
          subtotal: item.unitPrice * item.playerCount,
        };
        set((state) => ({
          comboItems: [...state.comboItems, newItem],
        }));
      },

      removeComboItem: (id) => {
        set((state) => ({
          comboItems: state.comboItems.filter((item) => item.id !== id),
        }));
      },

      updateComboItemPlayers: (id, playerCount) => {
        set((state) => ({
          comboItems: state.comboItems.map((item) => 
            item.id === id 
              ? { ...item, playerCount, subtotal: item.unitPrice * playerCount } 
              : item
          ),
        }));
      },

      updateComboItemDate: (id, date) => {
        set((state) => ({
          comboItems: state.comboItems.map((item) => 
            item.id === id ? { ...item, date } : item
          ),
        }));
      },

      getSubtotal: () => {
        const itemSubtotal = get().items.reduce((total, item) => total + item.subtotal, 0);
        const comboSubtotal = get().comboItems.reduce((total, item) => total + item.subtotal, 0);
        return itemSubtotal + comboSubtotal;
      },

      getGiftCardApplicableSubtotal: () => {
        const itemsApplicable = get().items.reduce((total, item) => {
          const isRestricted = (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(
            item.activityType
          );
          return isRestricted ? total : total + item.subtotal;
        }, 0);

        const combosApplicable = get().comboItems.reduce((total, combo) => {
          const hasRestricted = combo.lines.some(l => 
            (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(l.activityType)
          );
          return hasRestricted ? total : total + combo.subtotal;
        }, 0);

        return itemsApplicable + combosApplicable;
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const applicableSubtotalForGiftCard = get().getGiftCardApplicableSubtotal();
        
        const restrictedGiftCardDiscount = Math.min(get().giftCardDiscount, applicableSubtotalForGiftCard);
        const total = subtotal - get().couponDiscount - restrictedGiftCardDiscount;
        return Math.max(0, total);
      },

      clearCart: () => {
        set({
          items: [],
          comboItems: [],
          couponCode: null,
          couponDiscount: 0,
          giftCardCode: null,
          giftCardDiscount: 0,
        });
      },

      reset: () => {
        set({
          items: [],
          comboItems: [],
          guest: { firstName: "", lastName: "", email: "", phone: "" },
          couponCode: null,
          couponDiscount: 0,
          giftCardCode: null,
          giftCardDiscount: 0,
        });
      },
    }),
    {
      name: "octane-cart-storage",
      storage: createJSONStorage(() => localStorage),
      // Handle Date serialization/deserialization
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.items = (state.items || []).map((item) => ({
            ...item,
            date: new Date(item.date),
          }));
          state.comboItems = (state.comboItems || []).map((item) => ({
            ...item,
            date: new Date(item.date),
          }));
        }
      },
    }
  )
);
