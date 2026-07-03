"use client";
import React, { useEffect } from 'react';
import { Palette } from 'lucide-react';

const THEMES = [
    { id: 'winter', name: 'Winter (Default)' },
    { id: 'retro', name: 'Retro' },
    { id: 'cyberpunk', name: 'Cyberpunk' },
    { id: 'dim', name: 'Dim' },
    { id: 'luxury', name: 'Luxury' },
    { id: 'cupcake', name: 'Cupcake' },
    { id: 'dracula', name: 'Dracula' },
];

export const ThemeController = () => {
    // We can manage theme in local state or store. Store is better if we want to save to DB later.
    // For MVP, simple localStorage effect here.

    const changeTheme = (theme: string) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('cyclic-theme', theme);
    };

    useEffect(() => {
        const saved = localStorage.getItem('cyclic-theme');
        if (saved) {
            document.documentElement.setAttribute('data-theme', saved);
        }
    }, []);

    return (
        <div className="dropdown dropdown-top w-full">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-sm w-full justify-start gap-3 px-3 text-base-content/70 hover:bg-base-200">
                <Palette className="w-5 h-5" />
                <span className="hidden lg:block text-sm font-medium">Theme</span>
            </div>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52 mb-2 border border-base-200">
                {THEMES.map(t => (
                    <li key={t.id}>
                        <button onClick={() => changeTheme(t.id)} className="text-sm">
                            {t.name}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};
