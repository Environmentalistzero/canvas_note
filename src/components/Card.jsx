import React, { useRef } from 'react';
import { GripHorizontal, Trash2, X, Plus, Link as LinkIcon, Upload } from 'lucide-react';
import { ITEM_WIDTH } from '../constants.jsx';
import { handleImageUpload } from '../utils/helpers.jsx';

const Card = ({
    item,
    isSelected,
    isDragging,
    onMouseDown,
    onDelete,
    onUpdateContent,
    onUpdateTitle,
    onContextMenu,
    onStartConnection,
    onCompleteConnection,
    onInputFocus,
    onInputBlur
}) => {
    const fileInputRef = useRef(null);

    const autoResizeTextarea = (e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
    };

    const textareaRef = (el) => {
        if (el) {
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const base64 = await handleImageUpload(file);
            onUpdateContent(item.id, base64);
        } catch (err) {
            alert(err.message);
        }
    };

    const renderContent = () => {
        switch (item.type) {
            case 'text':
                return (
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        value={item.content}
                        onChange={(e) => {
                            onUpdateContent(item.id, e.target.value);
                            autoResizeTextarea(e);
                        }}
                        onFocus={onInputFocus}
                        onBlur={onInputBlur}
                        className="w-full h-auto bg-transparent resize-none outline-none text-slate-700 placeholder-slate-400 p-3 overflow-hidden"
                        placeholder="Bir şeyler yazın..."
                        onMouseDown={(e) => e.stopPropagation()}
                    />
                );
            case 'todo':
                let todos = [];
                try { todos = JSON.parse(item.content || '[]'); } catch { todos = []; }
                return (
                    <div className="p-3 flex flex-col gap-2 h-auto" onMouseDown={(e) => e.stopPropagation()}>
                        {todos.map((todo, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                                <input
                                    type="checkbox"
                                    checked={todo.done}
                                    onChange={(e) => {
                                        const newTodos = [...todos];
                                        newTodos[idx].done = e.target.checked;
                                        onUpdateContent(item.id, JSON.stringify(newTodos));
                                    }}
                                    className="w-4 h-4 mt-0.5 text-blue-500 rounded border-gray-300"
                                />
                                <textarea
                                    ref={textareaRef}
                                    rows={1}
                                    value={todo.text}
                                    onFocus={onInputFocus}
                                    onBlur={onInputBlur}
                                    onChange={(e) => {
                                        const newTodos = [...todos];
                                        newTodos[idx].text = e.target.value;
                                        onUpdateContent(item.id, JSON.stringify(newTodos));
                                        autoResizeTextarea(e);
                                    }}
                                    placeholder="Görev..."
                                    className={`flex-1 bg-transparent resize-none overflow-hidden outline-none text-sm ${todo.done ? 'line-through text-slate-400' : 'text-slate-700'}`}
                                />
                                <button onClick={() => {
                                    const newTodos = todos.filter((_, i) => i !== idx);
                                    onUpdateContent(item.id, JSON.stringify(newTodos));
                                }} className="text-slate-300 hover:text-red-500 mt-0.5"><X size={14} /></button>
                            </div>
                        ))}
                        <button
                            onClick={() => onUpdateContent(item.id, JSON.stringify([...todos, { text: '', done: false }]))}
                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1 font-medium"
                        >
                            <Plus size={12} /> Görev Ekle
                        </button>
                    </div>
                );
            case 'image':
                return (
                    <div className="p-3 flex flex-col gap-2 h-auto" onMouseDown={(e) => e.stopPropagation()}>
                        <div className="flex gap-1">
                            <input
                                type="text"
                                value={item.content && item.content.startsWith('data:') ? 'Yerel Resim' : (item.content || '')}
                                disabled={item.content && item.content.startsWith('data:')}
                                onFocus={onInputFocus}
                                onBlur={onInputBlur}
                                onChange={(e) => onUpdateContent(item.id, e.target.value)}
                                placeholder="Görsel URL'si yapıştırın..."
                                className="flex-1 text-xs p-1.5 border border-slate-200 rounded bg-white/50 outline-none focus:border-emerald-400 truncate"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="p-1.5 bg-white border border-slate-200 rounded text-slate-500 hover:bg-slate-50 transition-colors"
                                title="Resim Yükle"
                            >
                                <Upload size={14} />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                        {item.content && (
                            <div className="relative w-full h-auto min-h-[100px] bg-slate-100 rounded overflow-hidden group">
                                <img src={item.content} alt="User added" className="w-full h-auto object-contain"
                                    onError={(e) => e.target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNlMmU4ZjAiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGFsaWdubWVudC1iYXNlbGluZT0ibWlkZGxlIiBmaWxsPSIjOTRjM2QyIj5Hw7Zyc2VsIFnDvGtsZW5lbWVkaTwvdGV4dD48L3N2Zz4='}
                                />
                            </div>
                        )}
                    </div>
                );
            case 'link':
                return (
                    <div className="p-3 flex flex-col gap-2 h-auto" onMouseDown={(e) => e.stopPropagation()}>
                        <input
                            type="text"
                            value={item.content || ''}
                            onFocus={onInputFocus}
                            onBlur={onInputBlur}
                            onChange={(e) => onUpdateContent(item.id, e.target.value)}
                            placeholder="https://..."
                            className="w-full text-xs p-1.5 border border-slate-200 rounded bg-white/50 outline-none focus:border-purple-400 mb-2"
                        />
                        {item.content && (
                            <a href={item.content} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 bg-white rounded border border-slate-200 hover:border-purple-300 transition-colors group">
                                <div className="w-8 h-8 shrink-0 bg-purple-100 rounded flex items-center justify-center text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                    <LinkIcon size={16} />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-xs font-medium text-slate-700 truncate">{item.content.replace(/^https?:\/\//, '')}</p>
                                    <p className="text-[10px] text-slate-400 truncate">Tıklayarak git</p>
                                </div>
                            </a>
                        )}
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div
            id={`item-${item.id}`}
            onContextMenu={(e) => onContextMenu(e, item.id)}
            className={`absolute shadow-sm rounded-xl overflow-visible border ${isSelected ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md' : 'border-slate-200/80'} ${item.color} flex flex-col transition-shadow hover:shadow-md min-h-[60px] h-auto`}
            style={{
                left: `${item.x}px`,
                top: `${item.y}px`,
                width: `${ITEM_WIDTH}px`,
                cursor: isDragging ? 'grabbing' : 'auto',
                zIndex: isSelected || isDragging ? 50 : 20
            }}
        >
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-crosshair z-30 opacity-0 hover:opacity-100" onMouseUp={(e) => onCompleteConnection(e, item.id)}>
                <div className="w-3 h-3 rounded-full bg-slate-300 border-2 border-white shadow-sm hover:bg-blue-400 hover:scale-125 transition-all"></div>
            </div>
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-crosshair z-30 opacity-0 hover:opacity-100" onMouseDown={(e) => onStartConnection(e, item.id)}>
                <div className="w-3 h-3 rounded-full bg-slate-300 border-2 border-white shadow-sm hover:bg-blue-400 hover:scale-125 transition-all"></div>
            </div>

            <div className="h-8 shrink-0 bg-black/5 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing rounded-t-xl" onMouseDown={(e) => onMouseDown(e, item.id)}>
                <GripHorizontal size={14} className={isSelected ? 'text-blue-500' : 'text-slate-400'} />
                <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1 rounded transition-colors">
                    <Trash2 size={12} />
                </button>
            </div>

            <div className="px-3 pt-2 pb-0.5" onMouseDown={(e) => e.stopPropagation()}>
                <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => onUpdateTitle(item.id, e.target.value)}
                    onFocus={onInputFocus}
                    onBlur={onInputBlur}
                    placeholder="Başlık Ekle..."
                    className="w-full bg-transparent font-bold text-slate-800 outline-none placeholder-slate-400/60 border-b border-transparent focus:border-slate-300 transition-colors text-sm"
                />
            </div>

            {renderContent()}
        </div>
    );
};

export default React.memo(Card);
