"use client";
import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { Reflection } from '@/types';
import { X, Check, Target, Shield, Trophy } from 'lucide-react';
import { db } from '@/lib/appwrite'; // We'll need to add saveReflection to db services later

// Props: referenceId (e.g. Q1-C1-W1), type (WEEKLY/CYCLE), isOpen, onClose
// For MVP, we might just integrate this into the Week Column as a "Reflect" button?
// Or make a global ModalState just like DayModal.

interface ReflectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    referenceId: string;
    type: 'WEEKLY' | 'CYCLE';
    title: string;
}

export const ReflectionModal: React.FC<ReflectionModalProps> = ({ isOpen, onClose, referenceId, type, title }) => {
    const { getReflection, addReflection } = useAppStore();
    const [wins, setWins] = useState('');
    const [blockers, setBlockers] = useState('');
    const [focus, setFocus] = useState('');

    useEffect(() => {
        if (isOpen) {
            const exist = getReflection(referenceId);
            if (exist) {
                setWins(exist.content.wins || '');
                setBlockers(exist.content.blockers || '');
                setFocus(exist.content.fix || ''); // fix -> focus mapping
            } else {
                setWins('');
                setBlockers('');
                setFocus('');
            }
        }
    }, [isOpen, referenceId, getReflection]);

    if (!isOpen) return null;

    const handleSave = async () => {
        const ref: Reflection = {
            id: `${referenceId}-ref`,
            type,
            referenceId,
            content: { wins, blockers, fix: focus },
            createdAt: new Date().toISOString(),
        };

        addReflection(ref);

        // Persist to Appwrite
        await db.saveReflection(ref);

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-base-200">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-base-200 bg-base-200/50">
                    <h2 className="text-lg font-bold text-base-content flex items-center gap-2">
                        <Target className="w-5 h-5 text-primary" />
                        {title}
                    </h2>
                    <button onClick={onClose} className="btn btn-circle btn-ghost btn-sm">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex flex-col gap-6">

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text font-bold flex items-center gap-2">
                                <Trophy className="w-4 h-4 text-warning" /> Wins
                            </span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered h-24 focus:textarea-primary"
                            placeholder="What went well?"
                            value={wins}
                            onChange={e => setWins(e.target.value)}
                        ></textarea>
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text font-bold flex items-center gap-2">
                                <Shield className="w-4 h-4 text-error" /> Blockers
                            </span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered h-24 focus:textarea-error"
                            placeholder="What held you back?"
                            value={blockers}
                            onChange={e => setBlockers(e.target.value)}
                        ></textarea>
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text font-bold flex items-center gap-2">
                                🚀 Next Focus
                            </span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered h-24 focus:textarea-accent"
                            placeholder="One thing to improve..."
                            value={focus}
                            onChange={e => setFocus(e.target.value)}
                        ></textarea>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 border-t border-base-200 bg-base-200/50 flex justify-end gap-2">
                    <button onClick={onClose} className="btn btn-ghost">Cancel</button>
                    <button onClick={handleSave} className="btn btn-primary">
                        <Check className="w-4 h-4" /> Save Reflection
                    </button>
                </div>
            </div>
        </div>
    );
};
