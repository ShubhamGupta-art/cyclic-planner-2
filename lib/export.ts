import { DayEntry } from "@/types";

export function downloadCSV(entries: Record<string, DayEntry>) {
    // Columns: Date, Note, Color, Tags, Weight, Hours, UpdatedAt
    const headers = ['Date', 'Note', 'Color', 'Tags', 'Weight', 'Hours', 'UpdatedAt'];
    const rows = Object.values(entries).map(e => [
        e.date,
        e.note ? `"${e.note.replace(/"/g, '""')}"` : '',
        e.color || '',
        e.tags ? `"${e.tags.join(',')}"` : '',
        e.metrics?.weight || '',
        e.metrics?.hours || '',
        e.updatedAt || ''
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cyclic_planner_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
