import React from 'react';
import { Copy, Eraser, X } from 'lucide-react';
import { ITEM_COLORS } from '../constants.jsx';

const ContextMenu = ({ x, y, itemId, onClose, onDuplicate, onClearContent, onChangeColor }) => {
    return (
        <div
            className="fixed z-[100] bg-white border border-slate-200 shadow-xl rounded-xl p-3 w-52"
            style={{ left: x, top: y }}
            onContextMenu={(e) => e.preventDefault()}
        >
            <div className="flex flex-col gap-1 mb-3 pb-3 border-b border-slate-100">
                <button onClick={() => onDuplicate(itemId)} className="flex items-center gap-2 px-2 py-1.5 text-sm text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors w-full text-left font-medium">
                    <Copy size={15} /> Kartı Çoğalt
                </button>
                <button onClick={() => onClearContent(itemId)} className="flex items-center gap-2 px-2 py-1.5 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full text-left font-medium">
                    <Eraser size={15} /> İçeriği Temizle
                </button>
            </div>

            <div className="text-xs font-semibold text-slate-500 mb-3 px-1 flex justify-between items-center">
                <span>Kart Rengi</span>
                <button onClick={onClose} className="text-slate-400 hover:text-red-500 transition-colors"><X size={14} /></button>
            </div>
            <div className="flex flex-wrap gap-2">
                {ITEM_COLORS.map(c => (
                    <button
                        key={c}
                        className={`w-7 h-7 rounded-full border border-slate-200 ${c} hover:scale-110 transition-transform shadow-sm`}
                        onClick={() => onChangeColor(itemId, c)}
                        title="Renk Değiştir"
                    />
                ))}
            </div>
        </div>
    );
};

export default React.memo(ContextMenu);
