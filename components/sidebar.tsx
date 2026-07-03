"use client";
import React from 'react';
import { Download, Printer, Settings, Calendar } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { downloadCSV } from '@/lib/export';
import { ThemeController } from './theme-controller';

export const Sidebar = () => {
    const entries = useAppStore(state => state.entries);

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        downloadCSV(entries);
    };

    return (
        <aside className="no-print hidden md:flex flex-col w-16 lg:w-64 h-screen fixed left-0 top-0 border-r border-base-200 bg-base-100 z-20">
            <div className="p-4 flex items-center justify-center lg:justify-start gap-3 border-b border-base-200 h-16">
                <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-content font-bold text-xs">
                    CP
                </div>
                <span className="hidden lg:block font-bold text-base-content">Cyclic Planner</span>
            </div>

            <nav className="flex-1 flex flex-col gap-2 p-4">
                <button className="flex items-center gap-3 px-3 py-2 text-base-content/70 hover:bg-base-200 hover:shadow-sm rounded transition-all">
                    <Calendar className="w-5 h-5" />
                    <span className="hidden lg:block text-sm font-medium">Year View</span>
                </button>
                <button className="flex items-center gap-3 px-3 py-2 text-base-content/50 hover:text-base-content hover:bg-base-200 hover:shadow-sm rounded transition-all">
                    <Settings className="w-5 h-5" />
                    <span className="hidden lg:block text-sm font-medium">Settings</span>
                </button>
            </nav>

            <div className="p-4 border-t border-base-200 flex flex-col gap-2">
                <ThemeController />

                <button
                    onClick={handlePrint}
                    className="flex items-center gap-3 px-3 py-2 text-base-content/70 hover:bg-base-200 rounded transition-all w-full text-left"
                >
                    <Printer className="w-5 h-5" />
                    <span className="hidden lg:block text-sm font-medium">Print Chart</span>
                </button>

                <button
                    onClick={handleExport}
                    className="flex items-center gap-3 px-3 py-2 text-base-content/70 hover:bg-base-200 rounded transition-all w-full text-left"
                >
                    <Download className="w-5 h-5" />
                    <span className="hidden lg:block text-sm font-medium">Export CSV</span>
                </button>
            </div>
        </aside>
    );
};
