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

export interface PendingComboCheckout {
  comboId: string;
  playerCount: number;
  date: Date;
}

interface CartState {
  items: CartItem[];
  /** Combo checkout replaces cart items for this session (v1: no mixing). */
  pendingCombo: PendingComboCheckout | null;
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
  setGuest: (guest: CartState["guest"]) => void;
  setCoupon: (code: string | null, discount: number) => void;
  setGiftCard: (code: string | null, discount: number) => void;
  setPendingCombo: (payload: PendingComboCheckout) => void;
  updatePendingCombo: (partial: Partial<Pick<PendingComboCheckout, "playerCount" | "date">>) => void;
  clearPendingCombo: () => void;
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
      pendingCombo: null,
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
        const isMultipliable = ["per_person", "per_laps", "per_minutes"].includes(item.pricingType);
        const subtotal = isMultipliable 
          ? item.unitPrice * item.players 
          : item.unitPrice;
        
        const newItem: CartItem = {
          ...item,
          id: nanoid(),
          subtotal,
        };
        
        set((state) => ({
          pendingCombo: null,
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
              const isMultipliable = ["per_person", "per_laps", "per_minutes"].includes(item.pricingType);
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

      setPendingCombo: (payload) => {
        set({
          pendingCombo: payload,
          items: [],
          couponCode: null,
          couponDiscount: 0,
          giftCardCode: null,
          giftCardDiscount: 0,
        });
      },

      updatePendingCombo: (partial) => {
        set((state) => {
          if (!state.pendingCombo) return state;
          return {
            pendingCombo: { ...state.pendingCombo, ...partial },
          };
        });
      },

      clearPendingCombo: () => set({ pendingCombo: null }),

      getSubtotal: () => {
        return get().items.reduce((total, item) => total + item.subtotal, 0);
      },

      getGiftCardApplicableSubtotal: () => {
        return get().items.reduce((total, item) => {
          const isRestricted = (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(
            item.activityType
          );
          return isRestricted ? total : total + item.subtotal;
        }, 0);
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const applicableSubtotal = get().getGiftCardApplicableSubtotal();
        
        // Gift card discount can only apply to applicable items
        const restrictedGiftCardDiscount = Math.min(get().giftCardDiscount, applicableSubtotal);
        
        const total = subtotal - get().couponDiscount - restrictedGiftCardDiscount;
        return Math.max(0, total);
      },

      clearCart: () => {
        set({
          items: [],
          pendingCombo: null,
          couponCode: null,
          couponDiscount: 0,
          giftCardCode: null,
          giftCardDiscount: 0,
        });
      },

      reset: () => {
        set({
          items: [],
          pendingCombo: null,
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
          state.items = state.items.map((item) => ({
            ...item,
            date: new Date(item.date),
          }));
          if (state.pendingCombo?.date) {
            state.pendingCombo = {
              ...state.pendingCombo,
              date: new Date(state.pendingCombo.date as unknown as string),
            };
          }
        }
      },
    }
  )
);
