"use client";

import { create } from "zustand";

/**
 * Booking state shared by the home page widget and the /book flow, so a slot
 * chosen on the home page carries over into the full flow.
 *
 * PRIVACY: no PHI is persisted here. DOB, insurance and notes live in component
 * state only and are cleared after submission.
 */

export interface BookingDraft {
  reason: string;
  patientStatus: "new" | "returning";
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  timeLabel: string;
}

interface BookingState {
  draft: Partial<BookingDraft>;
  step: number;
  setDraft: (patch: Partial<BookingDraft>) => void;
  setStep: (step: number) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  draft: {},
  step: 1,
  setDraft: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
  setStep: (step) => set({ step }),
  reset: () => set({ draft: {}, step: 1 }),
}));
