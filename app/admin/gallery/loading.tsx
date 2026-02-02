import React from 'react';

export default function Loading() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="h-10 w-64 bg-slate-200 rounded animate-pulse"></div>
                <div className="h-10 w-40 bg-slate-200 rounded animate-pulse"></div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="aspect-[3/4] bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg animate-pulse" />
                {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="aspect-[3/4] bg-slate-200 rounded-lg animate-pulse flex flex-col overflow-hidden">
                        <div className="flex-1 bg-slate-300/50" />
                        <div className="h-16 bg-slate-200 p-4 space-y-2">
                            <div className="h-3 bg-slate-300 rounded w-3/4" />
                            <div className="h-2 bg-slate-300 rounded w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
