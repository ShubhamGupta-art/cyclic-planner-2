"use client";
import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { DayEntry } from '@/types';
import { X, Check, Camera, Image as ImageIcon } from 'lucide-react';
import { db } from '@/lib/appwrite';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { triggerConfetti } from '@/components/reward-effect';

const COLORS = [
    '#22c55e', // Green-500
    '#f59e0b', // Amber-500
    '#ef4444', // Red-500
    '#3b82f6', // Blue-500
    '#a855f7', // Purple-500
];

const PRESET_TAGS = ['Gym', 'Code', 'Video', 'Study', 'Rest'];

export const DayModal = () => {
    const { selectedDate, setSelectedDate, getEntry, addEntry } = useAppStore();
    const [note, setNote] = useState('');
    const [color, setColor] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [metrics, setMetrics] = useState({ weight: '', hours: '' });
    const [photo, setPhoto] = useState<File | null>(null);

    // Load data when selectedDate changes
    useEffect(() => {
        if (selectedDate) {
            const entry = getEntry(selectedDate);
            if (entry) {
                setNote(entry.note || '');
                setColor(entry.color || '');
                setTags(entry.tags || []);
                setMetrics({
                    weight: entry.metrics?.weight?.toString() || '',
                    hours: entry.metrics?.hours?.toString() || '',
                });
                // Photo restoration todo
            } else {
                setNote('');
                setColor('');
                setTags([]);
                setMetrics({ weight: '', hours: '' });
                setPhoto(null);
            }
        }
    }, [selectedDate, getEntry]);

    if (!selectedDate) return null;

    const handleSave = async () => {
        // Trigger confetti if significant entry (e.g., has color or note)
        if (note || color || tags.length > 0) {
            triggerConfetti();
        }

        // Mock image upload
        let photoId = '';
        if (photo) {
            console.log("Uploading photo...", photo.name);
            // await storage.createFile(...)
            photoId = 'uploaded-id';
        }

        const entry: DayEntry = {
            date: selectedDate,
            note,
            color,
            tags,
            metrics: {
                weight: parseFloat(metrics.weight),
                hours: parseFloat(metrics.hours),
                photoId,
            },
            updatedAt: new Date().toISOString(),
        };

        addEntry(entry);
        await db.saveEntry(entry);
        setSelectedDate(null);
    };

    const toggleTag = (t: string) => {
        if (tags.includes(t)) setTags(tags.filter(x => x !== t));
        else setTags([...tags, t]);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-base-200">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-base-200 bg-base-200/50">
                    <h2 className="text-lg font-bold text-base-content">
                        {format(new Date(selectedDate), 'EEEE, MMM d, yyyy')}
                    </h2>
                    <button onClick={() => setSelectedDate(null)} className="btn btn-circle btn-ghost btn-sm">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex flex-col gap-6 overflow-y-auto max-h-[70vh]">

                    {/* Colors */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-base-content/50 uppercase tracking-widest">Status</label>
                        <div className="flex gap-3">
                            {COLORS.map(c => (
                                <button
                                    key={c}
                                    onClick={() => setColor(c === color ? '' : c)}
                                    className={cn(
                                        "w-8 h-8 rounded-full border-2 transition-all",
                                        color === c ? "border-base-content scale-110" : "border-transparent hover:scale-105"
                                    )}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                            <button
                                onClick={() => setColor('')}
                                className="w-8 h-8 rounded-full border border-base-300 flex items-center justify-center text-xs text-base-content/30 hover:bg-base-200"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-base-content/50 uppercase tracking-widest">Focus</label>
                        <div className="flex flex-wrap gap-2">
                            {PRESET_TAGS.map(t => (
                                <button
                                    key={t}
                                    onClick={() => toggleTag(t)}
                                    className={cn(
                                        "px-3 py-1 rounded-full text-xs font-bold border transition-all",
                                        tags.includes(t)
                                            ? "bg-neutral text-neutral-content border-neutral"
                                            : "bg-base-100 text-base-content/60 border-base-300 hover:border-base-content/40"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label text-xs font-bold text-base-content/50 uppercase tracking-widest">Weight (kg)</label>
                            <input
                                type="number"
                                value={metrics.weight}
                                onChange={e => setMetrics({ ...metrics, weight: e.target.value })}
                                className="input input-sm input-bordered focus:input-accent"
                                placeholder="0.0"
                            />
                        </div>
                        <div className="form-control">
                            <label className="label text-xs font-bold text-base-content/50 uppercase tracking-widest">Hours</label>
                            <input
                                type="number"
                                value={metrics.hours}
                                onChange={e => setMetrics({ ...metrics, hours: e.target.value })}
                                className="input input-sm input-bordered focus:input-accent"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {/* Photo Logic */}
                    <div className="form-control">
                        <label className="label text-xs font-bold text-base-content/50 uppercase tracking-widest">Photo of the Day</label>
                        <div className="flex items-center gap-4">
                            <label className="btn btn-sm btn-outline gap-2">
                                <Camera className="w-4 h-4" />
                                {photo ? 'Change Photo' : 'Upload'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={e => setPhoto(e.target.files?.[0] || null)}
                                />
                            </label>
                            {photo && <span className="text-xs truncate max-w-[150px]">{photo.name}</span>}
                        </div>
                    </div>

                    {/* Note */}
                    <div className="form-control">
                        <label className="label text-xs font-bold text-base-content/50 uppercase tracking-widest">Note</label>
                        <textarea
                            value={note}
                            onChange={e => setNote(e.target.value)}
                            className="textarea textarea-bordered h-24 resize-none focus:textarea-accent"
                            placeholder="Reflect on your day..."
                        />
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 border-t border-base-200 bg-base-200/50 flex justify-end gap-2">
                    <button onClick={() => setSelectedDate(null)} className="btn btn-ghost btn-sm">Cancel</button>
                    <button onClick={handleSave} className="btn btn-primary btn-sm gap-2">
                        <Check className="w-4 h-4" /> Save
                    </button>
                </div>
            </div>
        </div>
    );
};
