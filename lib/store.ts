import { create } from 'zustand';
import { YearPlan, DayEntry, Reflection } from '@/types';

interface AppState {
    yearPlan: YearPlan | null;
    entries: Record<string, DayEntry>; // Key: YYYY-MM-DD

    setYearPlan: (plan: YearPlan) => void;
    addEntry: (entry: DayEntry) => void;
    getEntry: (date: string) => DayEntry | undefined;

    // UI State
    selectedDate: string | null;
    setSelectedDate: (date: string | null) => void;

    // Reflections
    reflections: Record<string, Reflection>; // Key: refId (e.g. Q1-C1-W1)
    addReflection: (ref: Reflection) => void;
    getReflection: (refId: string) => Reflection | undefined;

    // Gamification
    getXP: () => { total: number; level: number; progress: number; nextLevelXp: number };
}

export const useAppStore = create<AppState>((set, get) => ({
    yearPlan: null,
    entries: {},
    reflections: {},

    setYearPlan: (plan) => set({ yearPlan: plan }),

    addEntry: (entry) => set((state) => ({
        entries: {
            ...state.entries,
            [entry.date]: entry,
        }
    })),

    getEntry: (date) => get().entries[date],

    selectedDate: null,
    setSelectedDate: (date) => set({ selectedDate: date }),

    addReflection: (ref) => set((state) => ({
        reflections: { ...state.reflections, [ref.referenceId]: ref }
    })),
    getReflection: (refId) => get().reflections[refId],

    getXP: () => {
        const { entries, reflections } = get();

        // XP Rules:
        // Entry = 10xp
        // Tag = 5xp
        // Reflection = 50xp

        let total = 0;
        Object.values(entries).forEach(e => {
            total += 10;
            if (e.tags) total += (e.tags.length * 5);
            if (e.metrics?.weight || e.metrics?.hours) total += 5;
        });

        Object.values(reflections).forEach(() => {
            total += 50;
        });

        // Leveling:
        // L1: 0-100
        // L2: 100-250 (150 delta)
        // L3: 250-450 (200 delta)
        // Simple for MVP: Level = floor(total / 100) + 1
        const level = Math.floor(total / 100) + 1;
        const currentLevelBase = (level - 1) * 100;
        const nextLevelXp = level * 100;
        const progress = ((total - currentLevelBase) / 100) * 100; // 100 is fixed step for now for simplicity

        return { total, level, progress, nextLevelXp };
    }
}));
