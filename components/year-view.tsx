"use client";
import React, { useState } from 'react';
import { YearPlan, Quarter, Cycle, Week } from '@/types';
import { DayCell } from './day-cell';
import { addDays, format } from 'date-fns';
import { useAppStore } from '@/lib/store';
import { motion } from 'framer-motion';
import { ReflectionModal } from './reflection-modal';
import { cn } from '@/lib/utils';

// --- Week Column ---
export const WeekColumn: React.FC<{ week: Week }> = ({ week }) => {
    const getEntry = useAppStore(state => state.getEntry);
    const getReflection = useAppStore(state => state.getReflection);
    const [isReflectOpen, setIsReflectOpen] = useState(false);

    const days = Array.from({ length: 7 }).map((_, i) => addDays(week.startDate, i));
    const hasReflection = !!getReflection(week.id);

    return (
        <>
            <div className="flex flex-col gap-1 w-min">
                <button
                    onClick={() => setIsReflectOpen(true)}
                    className={cn(
                        "text-[9px] text-center font-bold uppercase tracking-widest hover:text-primary transition-colors",
                        hasReflection ? "text-primary" : "text-base-content/40"
                    )}
                >
                    {week.weekLabel}
                </button>
                <div className="flex flex-col gap-1">
                    {days.map((d) => (
                        <DayCell
                            key={d.toISOString()}
                            date={d}
                            entry={getEntry(format(d, 'yyyy-MM-dd'))}
                        />
                    ))}
                </div>
            </div>

            <ReflectionModal
                isOpen={isReflectOpen}
                onClose={() => setIsReflectOpen(false)}
                referenceId={week.id}
                type="WEEKLY"
                title={`Review ${week.weekLabel}`}
            />
        </>
    );
};

// --- Cycle Box ---
export const CycleBox: React.FC<{ cycle: Cycle }> = ({ cycle }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="card card-compact border border-base-200 bg-base-100 shadow-sm hover:shadow-md transition-shadow"
        >
            <div className="card-body p-3 gap-2">
                <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-base-content/70">{cycle.label}</span>
                    <span className="font-light text-base-content/30">
                        {format(cycle.startDate, 'MMM d')} - {format(cycle.endDate, 'MMM d')}
                    </span>
                </div>
                <div className="flex gap-2">
                    {cycle.weeks.map(w => <WeekColumn key={w.id} week={w} />)}
                </div>
            </div>
        </motion.div>
    );
};

// --- Reset Week Box ---
export const ResetWeekBox: React.FC<{ week: Week }> = ({ week }) => {
    return (
        <div className="card card-compact border border-base-200/50 bg-base-200/30 p-2 opacity-80 flex flex-col justify-end">
            <div className="text-[10px] font-bold text-base-content/30 text-center uppercase mb-1">Reset</div>
            <div className="flex gap-2">
                <WeekColumn week={week} />
            </div>
        </div>
    );
};

// --- Quarter Row ---
export const QuarterRow: React.FC<{ quarter: Quarter }> = ({ quarter }) => {
    return (
        <motion.section
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-col gap-3"
        >
            <div className="flex items-center gap-4">
                <div className="badge badge-lg badge-neutral font-bold rounded-md">Q{quarter.index}</div>
                <div className="h-px bg-base-200 flex-1"></div>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-base-300">
                {quarter.cycles.map(c => <CycleBox key={c.id} cycle={c} />)}
                {quarter.resetWeek && <ResetWeekBox week={quarter.resetWeek} />}
            </div>
        </motion.section>
    );
};

// --- Main Year View ---
export const YearView: React.FC<{ yearPlan: YearPlan }> = ({ yearPlan }) => {
    return (
        <div className="flex flex-col gap-10 p-4 md:p-10 max-w-[1600px] mx-auto">
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-end border-b border-base-200 pb-4"
            >
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-base-content">
                        {yearPlan.year}
                    </h1>
                    <p className="text-base-content/50 font-medium">Cyclic Plan</p>
                </div>
                <div className="badge badge-outline gap-2">
                    Start: {format(yearPlan.startDate, 'MMM d')}
                </div>
            </motion.header>

            {yearPlan.quarters.map(q => <QuarterRow key={q.id} quarter={q} />)}

            {yearPlan.bonusWeek && (
                <div className="mt-8 opacity-50">
                    <ResetWeekBox week={yearPlan.bonusWeek} />
                </div>
            )}
        </div>
    );
};
