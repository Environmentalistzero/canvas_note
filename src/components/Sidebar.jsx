import React from 'react';
import { Type, Image as ImageIcon, CheckSquare, Link as LinkIcon, Undo2, Redo2, Plus } from 'lucide-react';

const Sidebar = ({ onAddItem, onUndo, onRedo, canUndo, canRedo }) => {
    const handleDragStart = (e, type) => {
        e.dataTransfer.setData('itemType', type);

        // Create a ghost element that looks like a card
        const ghost = document.createElement('div');
        ghost.className = `fixed top-[-1000px] w-64 h-32 bg-white border-2 border-blue-500 rounded-xl shadow-2xl flex flex-col pointer-events-none z-[9999]`;
        ghost.innerHTML = `
            <div class="h-6 bg-slate-100 rounded-t-xl border-b flex items-center px-2">
                <div class="w-2 h-2 rounded-full bg-slate-300"></div>
            </div>
            <div class="p-3">
                <div class="w-1/2 h-4 bg-slate-200 rounded mb-2"></div>
                <div class="w-full h-10 bg-slate-50 rounded"></div>
            </div>
        `;
        document.body.appendChild(ghost);
        e.dataTransfer.setDragImage(ghost, 128, 40);

        // Cleanup ghost after a delay
        setTimeout(() => document.body.removeChild(ghost), 0);
    };

    return (
        <div className="w-16 bg-white shadow-[2px_0_8px_rgba(0,0,0,0.1)] flex flex-col items-center py-6 z-20 gap-4">
            <div className="bg-slate-900 text-white p-2.5 rounded-xl mb-4 shadow-md">
                <Plus size={20} />
            </div>

            <button
                onClick={() => onAddItem('text')}
                draggable
                onDragStart={(e) => handleDragStart(e, 'text')}
                className="p-3 text-slate-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-xl transition-all group"
                title="Metin"
            >
                <Type size={22} className="group-active:scale-95 transition-transform" />
            </button>
            <button
                onClick={() => onAddItem('todo')}
                draggable
                onDragStart={(e) => handleDragStart(e, 'todo')}
                className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all group"
                title="Yapılacaklar"
            >
                <CheckSquare size={22} className="group-active:scale-95 transition-transform" />
            </button>
            <button
                onClick={() => onAddItem('image')}
                draggable
                onDragStart={(e) => handleDragStart(e, 'image')}
                className="p-3 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all group"
                title="Görsel"
            >
                <ImageIcon size={22} className="group-active:scale-95 transition-transform" />
            </button>
            <button
                onClick={() => onAddItem('link')}
                draggable
                onDragStart={(e) => handleDragStart(e, 'link')}
                className="p-3 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all group"
                title="Link"
            >
                <LinkIcon size={22} className="group-active:scale-95 transition-transform" />
            </button>

            <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-slate-100 w-full items-center">
                <button
                    onClick={onUndo}
                    disabled={!canUndo}
                    className="p-2 text-slate-400 disabled:opacity-30 disabled:hover:bg-transparent hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
                    title="Geri Al"
                >
                    <Undo2 size={20} />
                </button>
                <button
                    onClick={onRedo}
                    disabled={!canRedo}
                    className="p-2 text-slate-400 disabled:opacity-30 disabled:hover:bg-transparent hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
                    title="İleri Al"
                >
                    <Redo2 size={20} />
                </button>
            </div>
        </div>
    );
};

export default React.memo(Sidebar);
