"use client";
import React, { useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { Activity, Video, Scale, Flame, Trophy } from 'lucide-react';

export const MetricsSidebar = () => {
    const entries = useAppStore(state => state.entries);
    const getXP = useAppStore(state => state.getXP);
    const { total, level, progress, nextLevelXp } = getXP();

    // Compute metrics
    const stats = useMemo(() => {
        const values = Object.values(entries);
        const sortedDates = Object.keys(entries).sort();

        // Naive active days
        const activeDays = values.length;

        const totalVideos = values.reduce((acc, curr) => acc + (curr.tags?.includes('Video') ? 1 : 0), 0);
        const totalHours = values.reduce((acc, curr) => acc + (Number(curr.metrics?.hours) || 0), 0);

        const weightEntries = values.filter(e => e.metrics?.weight);
        const avgWeight = weightEntries.length
            ? (weightEntries.reduce((acc, c) => acc + (c.metrics!.weight as number), 0) / weightEntries.length).toFixed(1)
            : '-';

        return { totalVideos, totalHours, avgWeight, activeDays };
    }, [entries]);

    return (
        <aside className="no-print hidden xl:flex flex-col w-64 h-screen fixed right-0 top-0 border-l border-base-200 bg-base-100/50 backdrop-blur z-20 p-4 gap-6 overflow-y-auto">
            <h2 className="font-bold text-lg text-base-content flex items-center gap-2">
                <Trophy className="w-5 h-5 text-warning" />
                Level {level}
            </h2>

            {/* Level Widget */}
            <div className="flex flex-col items-center p-4 bg-base-200 rounded-2xl shadow-inner gap-2">
                <div className="radial-progress text-primary font-bold text-xl" style={{ "--value": progress, "--size": "5rem", "--thickness": "0.5rem" } as any} role="progressbar">
                    {Math.floor(progress)}%
                </div>
                <div className="text-xs text-base-content/60 font-medium text-center">
                    {total} / {nextLevelXp} XP <br />
                    to Level {level + 1}
                </div>
            </div>

            {/* Stats Block - DaisyUI */}
            <div className="stats stats-vertical shadow-sm w-full bg-base-100 border border-base-200">

                <div className="stat p-3">
                    <div className="stat-figure text-primary">
                        <Video className="w-6 h-6" />
                    </div>
                    <div className="stat-title text-xs">Videos</div>
                    <div className="stat-value text-lg text-primary">{stats.totalVideos}</div>
                </div>

                <div className="stat p-3">
                    <div className="stat-figure text-secondary">
                        <Activity className="w-6 h-6" />
                    </div>
                    <div className="stat-title text-xs">Hours</div>
                    <div className="stat-value text-lg text-secondary">{stats.totalHours}</div>
                </div>

                <div className="stat p-3">
                    <div className="stat-figure text-accent">
                        <Scale className="w-6 h-6" />
                    </div>
                    <div className="stat-title text-xs">Weight</div>
                    <div className="stat-value text-lg text-accent">{stats.avgWeight}</div>
                </div>

                <div className="stat p-3">
                    <div className="stat-figure text-warning">
                        <Flame className="w-6 h-6" />
                    </div>
                    <div className="stat-title text-xs">Streak</div>
                    <div className="stat-value text-lg text-warning">{stats.activeDays}</div>
                </div>
            </div>

            {/* Heatmap Mini Visual */}
            <div className="flex flex-col gap-2 opacity-70">
                <div className="text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Recent Activity</div>
                <div className="grid grid-cols-7 gap-1">
                    {/* Render last 28 days as tiny squares */}
                    {Array.from({ length: 28 }).map((_, i) => (
                        <div key={i} className="w-2 h-2 rounded-[2px] bg-base-300 hover:bg-primary transition-colors"></div>
                    ))}
                </div>
            </div>

        </aside>
    );
};
