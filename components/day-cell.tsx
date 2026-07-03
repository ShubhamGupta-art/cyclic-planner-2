"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DayEntry } from '@/types';
import { useAppStore } from '@/lib/store';
import { Info, Scale, Clock } from 'lucide-react';

interface DayCellProps {
    date: Date;
    entry?: DayEntry;
    onClick?: () => void;
    dayLabel?: string; // M, T, W...
    isMonthStart?: boolean;
}

export const DayCell: React.FC<DayCellProps> = ({ date, entry }) => {
    const setSelectedDate = useAppStore(state => state.setSelectedDate);
    const formattedDate = format(date, 'yyyy-MM-dd');
    const isToday = formattedDate === format(new Date(), 'yyyy-MM-dd');

    const handleClick = () => {
        setSelectedDate(formattedDate);
    };

    const hasColor = !!entry?.color;
    const hasContent = entry && (entry.note || entry.tags.length > 0 || entry.metrics.weight || entry.metrics.hours);

    return (
        <div
            onClick={handleClick}
            className={cn(
                "group relative w-8 h-8 md:w-10 md:h-10 border border-base-300 flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-110 hover:shadow-lg hover:z-30",
                isToday && "ring-2 ring-primary z-10",
                !hasColor && "bg-base-100 hover:bg-base-200"
            )}
            style={hasColor ? { backgroundColor: entry.color } : {}}
        >
            {/* Date Number */}
            <span className={cn(
                "text-[10px] font-bold z-10",
                hasColor ? "text-white drop-shadow-md" : "text-base-content/50"
            )}>
                {format(date, 'd')}
            </span>

            {/* Tags Indicator */}
            {entry && entry.tags.length > 0 && (
                <div className="absolute bottom-0 right-0 flex gap-0.5 p-0.5">
                    {entry.tags.slice(0, 3).map(t => (
                        <div
                            key={t}
                            className={cn(
                                "w-1.5 h-1.5 rounded-full shadow-sm",
                                hasColor ? "bg-white/80" : "bg-primary/50"
                            )}
                        />
                    ))}
                </div>
            )}

            {/* Link/Hover Card */}
            {hasContent && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-base-100/90 backdrop-blur text-base-content text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none border border-base-200">
                    <div className="font-bold border-b border-base-content/10 pb-1 mb-1">
                        {format(date, 'MMM do')}
                    </div>

                    {entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                            {entry.tags.map(t => (
                                <span key={t} className="badge badge-xs badge-neutral">{t}</span>
                            ))}
                        </div>
                    )}

                    {entry.metrics && (
                        <div className="flex gap-3 text-[10px] mb-2 text-base-content/70">
                            {entry.metrics.weight && (
                                <span className="flex items-center gap-1"><Scale className="w-3 h-3" /> {entry.metrics.weight}kg</span>
                            )}
                            {entry.metrics.hours && (
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {entry.metrics.hours}h</span>
                            )}
                        </div>
                    )}

                    {entry.note && (
                        <p className="italic text-base-content/60 line-clamp-3">
                            "{entry.note}"
                        </p>
                    )}

                    {/* Arrow */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-base-100/90"></div>
                </div>
            )}
        </div>
    );
};
