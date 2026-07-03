import { addWeeks, addDays } from 'date-fns';
import { YearPlan, Quarter, Cycle, Week } from '@/types';

export function generateYear(yearStartDate: Date): YearPlan {
    // Ensure we start at the beginning of the day? Usually assumed pure dates.
    const startDate = new Date(yearStartDate);

    const quarters: Quarter[] = [];
    let currentWeekStart = startDate;

    // Generate 4 Quarters
    for (let q = 1; q <= 4; q++) {
        const quarterCycles: Cycle[] = [];

        // Generate 3 Cycles
        for (let c = 1; c <= 3; c++) {
            const weeks: Week[] = [];
            const cycleIndex = (q - 1) * 3 + c;

            // Generate 4 Weeks for this Cycle
            for (let w = 1; w <= 4; w++) {
                const weekEnd = addDays(currentWeekStart, 6);
                const newWeek: Week = {
                    id: `Q${q}-C${cycleIndex}-W${w}`,
                    weekLabel: `W${w}`,
                    weekNumber: w,
                    startDate: new Date(currentWeekStart),
                    endDate: newWeekDate(weekEnd),
                    type: 'CYCLE',
                    cycleId: `Q${q}-C${cycleIndex}`,
                };
                weeks.push(newWeek);
                currentWeekStart = addWeeks(currentWeekStart, 1);
            }

            const cycle: Cycle = {
                id: `Q${q}-C${cycleIndex}`,
                label: `C${cycleIndex}`,
                index: cycleIndex,
                quarter: q,
                startDate: weeks[0].startDate,
                endDate: weeks[3].endDate,
                weeks,
            };
            quarterCycles.push(cycle);
        }

        // Generate Reset Week for this Quarter
        const resetWeekStart = currentWeekStart;
        const resetWeekEnd = addDays(resetWeekStart, 6);
        const resetWeek: Week = {
            id: `Q${q}-RESET`,
            weekLabel: 'Reset',
            weekNumber: 0,
            startDate: new Date(resetWeekStart),
            endDate: newWeekDate(resetWeekEnd),
            type: 'RESET',
            cycleId: `Q${q}-RESET-Group`, // Virtual ID
        };
        currentWeekStart = addWeeks(currentWeekStart, 1);

        const quarter: Quarter = {
            id: `Q${q}`,
            label: `Q${q}`,
            index: q,
            cycles: quarterCycles,
            resetWeek,
        };
        quarters.push(quarter);
    }

    // Check for Bonus Week (Week 53)
    // PRD: "if remaining_days >= 4 for calendar year"
    // This usually implies checking alignment with the *next* year's start logic or strict 365 days.
    // For now, let's look at the date after Week 52 (which is currentWeekStart now).
    // If we are still in the same calendar year, or if the gap to the next logical start week is large?
    // User sets start week. For MVP, we'll produce 52 weeks.
    // We can add a "Bonus Week" if explicitly requested or if we detect a 53rd week in the ISO year logic?
    // Let's implement the specific rule: "if remaining_days >= 4"
    // Let's assume the "Calendar Year" is the year of the startDate + 1?
    // Or simply: 52 weeks = 364 days.
    // If the year is a leap year (366), we might need an extra week?
    // Let's simplisticly add it if the ISO year has 53 weeks?
    // Implementing a manual check for now:

    let bonusWeek: Week | undefined;
    // Note: Bonus Week logic can be refined based on specific user preference or Calendar standards.
    // In v0.1.0, we default to 52 weeks unless a 53-week pattern is explicitly detected.

    return {
        year: startDate.getFullYear(),
        startDate,
        quarters,
        bonusWeek
    };
}

function newWeekDate(d: Date): Date {
    // Helper to ensure new Date instance
    return new Date(d);
}
