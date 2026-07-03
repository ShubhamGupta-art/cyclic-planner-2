export type CycleType = 'REGULAR' | 'RESET' | 'BONUS';
export type WeekType = 'CYCLE' | 'RESET' | 'BONUS';
export type DayType = 'WEEKDAY' | 'WEEKEND';

export interface User {
    id: string;
    email: string;
    preferences: {
        startDay: 'Mon' | 'Sun';
        theme: 'light' | 'dark' | 'system';
        colors: string[]; // Custom color palette
    };
}

export interface DayMetrics {
    weight?: number;
    hoursCoded?: number;
    videosPublished?: boolean;
    // Extensible for custom metrics later
    [key: string]: string | number | boolean | undefined;
}

export interface DayEntry {
    id?: string; // Optional for new entries before DB save
    date: string; // ISO date string YYYY-MM-DD
    note?: string;
    color?: string; // Hex code or preset name
    tags: string[]; // ['V', 'C', 'R'] etc.
    metrics: DayMetrics;
    createdAt?: string;
    updatedAt?: string;
}

export interface Week {
    id: string;
    weekLabel: string; // "W1", "W2", "W3", "W4", "Reset", "Bonus"
    weekNumber: number; // 0 for special weeks, 1-4 for cycle weeks
    startDate: Date;
    endDate: Date;
    type: WeekType;
    cycleId: string;
}

export interface Cycle {
    id: string;
    label: string; // "C1", "C2" ... "C13"
    index: number; // 1-13
    quarter: number; // 1-4
    startDate: Date;
    endDate: Date;
    weeks: Week[];
}

export interface Quarter {
    id: string;
    label: string; // "Q1", "Q2" ...
    index: number; // 1-4
    cycles: Cycle[];
    resetWeek?: Week; // The week AFTER the 3 cycles
}

export interface YearPlan {
    year: number;
    startDate: Date; // The anchor start date
    quarters: Quarter[];
    bonusWeek?: Week; // Week 53/0 if needed
}

export interface Reflection {
    id: string;
    type: 'WEEKLY' | 'CYCLE';
    referenceId: string; // Week ID or Cycle ID
    content: {
        wins: string;
        blockers: string;
        fix: string;
        [key: string]: string;
    };
    createdAt: string;
}
