import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useHistory } from './hooks/useHistory';
import Sidebar from './components/Sidebar.jsx';
import Card from './components/Card.jsx';
import ConnectionLayer from './components/ConnectionLayer.jsx';
import ContextMenu from './components/ContextMenu.jsx';
import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    ITEM_WIDTH,
    DEFAULT_ITEMS,
    STORAGE_KEY
} from './constants.jsx';

export default function App() {
    // --- STATE & HISTORY ---
    const {
        state: data,
        setState: setData,
        undo,
        redo,
        canUndo,
        canRedo
    } = useHistory({ items: [], connections: [] });

    const [isLoaded, setIsLoaded] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectionStart, setSelectionStart] = useState(null);
    const [selectionCurrent, setSelectionCurrent] = useState(null);
    const [dragging, setDragging] = useState(null);
    const [connecting, setConnecting] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);

    const historySnapshot = useRef(null);
    const canvasRef = useRef(null);

    // --- HANDLERS (MEMOIZED) ---
    const handleInputFocus = useCallback(() => {
        historySnapshot.current = data;
    }, [data]);

    const handleInputBlur = useCallback(() => {
        historySnapshot.current = null;
    }, []);

    const deleteItem = useCallback((id) => {
        const idsToDelete = selectedIds.includes(id) ? selectedIds : [id];
        setData({
            items: data.items.filter(item => !idsToDelete.includes(item.id)),
            connections: data.connections.filter(conn => !idsToDelete.includes(conn.from) && !idsToDelete.includes(conn.to))
        });
        setSelectedIds([]);
    }, [data, selectedIds, setData]);

    const addItem = useCallback((type) => {
        const container = document.getElementById('canvas-container');
        const scrollX = container ? container.scrollLeft : 0;
        const scrollY = container ? container.scrollTop : 0;
        const viewportCenterX = scrollX + window.innerWidth / 2 - ITEM_WIDTH / 2;
        const viewportCenterY = scrollY + window.innerHeight / 2 - 100;

        const newItem = {
            id: Date.now(),
            type,
            title: '',
            x: Math.min(Math.max(0, viewportCenterX), CANVAS_WIDTH - ITEM_WIDTH),
            y: Math.min(Math.max(0, viewportCenterY), CANVAS_HEIGHT - 200),
            content: type === 'todo' ? JSON.stringify([{ text: '', done: false }]) : '',
            color: type === 'text' ? 'bg-yellow-50' : type === 'todo' ? 'bg-blue-50' : type === 'image' ? 'bg-emerald-50' : 'bg-purple-50'
        };

        setData({
            ...data,
            items: [...data.items, newItem]
        });
        setSelectedIds([newItem.id]);
    }, [data, setData]);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('itemType');
        if (!type) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left - (ITEM_WIDTH / 2);
        const y = e.clientY - rect.top - 40; // Offset for drag handle

        const newItem = {
            id: Date.now(),
            type,
            title: '',
            x: Math.min(Math.max(0, x), CANVAS_WIDTH - ITEM_WIDTH),
            y: Math.min(Math.max(0, y), CANVAS_HEIGHT - 200),
            content: type === 'todo' ? JSON.stringify([{ text: '', done: false }]) : '',
            color: type === 'text' ? 'bg-yellow-50' : type === 'todo' ? 'bg-blue-50' : type === 'image' ? 'bg-emerald-50' : 'bg-purple-50'
        };

        setData({
            ...data,
            items: [...data.items, newItem]
        });
        setSelectedIds([newItem.id]);
    }, [data, setData]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault(); // Required to allow drop
    }, []);

    // --- EFFECTS ---
    useEffect(() => {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                if (parsed?.savedItems?.length > 0) {
                    setData({
                        items: parsed.savedItems,
                        connections: parsed.savedConnections || []
                    });
                } else {
                    setData({ items: DEFAULT_ITEMS, connections: [] });
                }
            } catch (e) {
                console.error("Veri yüklenirken hata", e);
                setData({ items: DEFAULT_ITEMS, connections: [] });
            }
        } else {
            setData({ items: DEFAULT_ITEMS, connections: [] });
        }
        setIsLoaded(true);
    }, [setData]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
                if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
                    return;
                }
                if (selectedIds.length > 1 && !window.confirm(`${selectedIds.length} öğeyi silmek istediğinize emin misiniz?`)) {
                    return;
                }
                deleteItem(selectedIds[0]);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIds, deleteItem]);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                savedItems: data.items,
                savedConnections: data.connections
            }));
        }
    }, [data, isLoaded]);

    const updateItem = useCallback((id, updates) => {
        setData({
            ...data,
            items: data.items.map(item => item.id === id ? { ...item, ...updates } : item)
        });
    }, [data, setData]);

    const duplicateItem = useCallback((id) => {
        const itemToCopy = data.items.find(i => i.id === id);
        if (!itemToCopy) return;

        const newItem = {
            ...itemToCopy,
            id: Date.now(),
            x: Math.min(itemToCopy.x + 30, CANVAS_WIDTH - ITEM_WIDTH),
            y: Math.min(itemToCopy.y + 30, CANVAS_HEIGHT - 100)
        };

        setData({
            ...data,
            items: [...data.items, newItem]
        });
        setContextMenu(null);
    }, [data, setData]);

    // --- MOUSE EVENTS ---

    const handleMouseDownOnItem = useCallback((e, id) => {
        if (e.button !== 0) return;
        e.stopPropagation();

        historySnapshot.current = data;

        let activeIds = selectedIds.includes(id) ? selectedIds : [id];
        if (!selectedIds.includes(id)) setSelectedIds([id]);

        const draggedItemsData = activeIds.map(activeId => {
            const item = data.items.find(i => i.id === activeId);
            return { id: activeId, startX: item.x, startY: item.y };
        });

        setDragging({
            mouseX: e.clientX,
            mouseY: e.clientY,
            itemsData: draggedItemsData
        });
    }, [data, selectedIds]);

    const handleCanvasMouseDown = (e) => {
        if (contextMenu) setContextMenu(null);
        if (e.button !== 0) return;
        if (e.target.id === 'canvas-bg' || e.target.tagName === 'svg') {
            const rect = canvasRef.current.getBoundingClientRect();
            const startX = e.clientX - rect.left;
            const startY = e.clientY - rect.top;

            setSelectionStart({ x: startX, y: startY });
            setSelectionCurrent({ x: startX, y: startY });
            setSelectedIds([]);
            historySnapshot.current = data;
            // Prevent text selection while drawing selection box
            document.body.style.userSelect = 'none';
        }
    };

    const handleMouseMove = (e) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        if (dragging) {
            const dx = e.clientX - dragging.mouseX;
            const dy = e.clientY - dragging.mouseY;

            setData({
                ...data,
                items: data.items.map(item => {
                    const dData = dragging.itemsData.find(d => d.id === item.id);
                    if (dData) {
                        return {
                            ...item,
                            x: Math.max(0, Math.min(dData.startX + dx, CANVAS_WIDTH - ITEM_WIDTH)),
                            y: Math.max(0, Math.min(dData.startY + dy, CANVAS_HEIGHT - 60))
                        };
                    }
                    return item;
                })
            });
        }
        else if (connecting) {
            setConnecting({ ...connecting, currentX, currentY });
        }
        else if (selectionStart) {
            setSelectionCurrent({ x: currentX, y: currentY });
            const minX = Math.min(selectionStart.x, currentX);
            const maxX = Math.max(selectionStart.x, currentX);
            const minY = Math.min(selectionStart.y, currentY);
            const maxY = Math.max(selectionStart.y, currentY);

            const newSelectedIds = data.items.filter(item => {
                const element = document.getElementById(`item-${item.id}`);
                const height = element ? element.offsetHeight : 80;
                return (item.x < maxX && (item.x + ITEM_WIDTH) > minX &&
                    item.y < maxY && (item.y + height) > minY);
            }).map(i => i.id);

            setSelectedIds(newSelectedIds);
        }
    };

    const handleMouseUp = () => {
        setDragging(null);
        setConnecting(null);
        setSelectionStart(null);
        historySnapshot.current = null;
        document.body.style.userSelect = 'auto'; // Restore text selection
    };

    // --- UTILS ---
    const startConnection = (e, id) => {
        e.stopPropagation();
        const rect = canvasRef.current.getBoundingClientRect();
        setConnecting({ fromId: id, currentX: e.clientX - rect.left, currentY: e.clientY - rect.top });
    };

    const completeConnection = (e, toId) => {
        e.stopPropagation();
        if (connecting && connecting.fromId !== toId) {
            const exists = data.connections.find(c => c.from === connecting.fromId && c.to === toId);
            if (!exists) {
                setData({
                    ...data,
                    connections: [...data.connections, { id: Date.now(), from: connecting.fromId, to: toId }]
                });
            }
        }
    };

    return (
        <div className="flex h-screen w-screen overflow-hidden text-slate-800 font-sans bg-slate-800">
            <Sidebar
                onAddItem={addItem}
                onUndo={undo}
                onRedo={redo}
                canUndo={canUndo}
                canRedo={canRedo}
            />

            <div id="canvas-container" className="flex-1 overflow-auto relative custom-scrollbar bg-[#f8fafc]">
                <div
                    ref={canvasRef}
                    id="canvas-bg"
                    className="relative origin-top-left"
                    style={{
                        width: `${CANVAS_WIDTH}px`,
                        height: `${CANVAS_HEIGHT}px`,
                        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                        backgroundSize: '24px 24px'
                    }}
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                >
                    {selectionStart && selectionCurrent && (
                        <div
                            className="absolute border border-blue-500 bg-blue-500/10 z-50 pointer-events-none"
                            style={{
                                left: Math.min(selectionStart.x, selectionCurrent.x),
                                top: Math.min(selectionStart.y, selectionCurrent.y),
                                width: Math.abs(selectionCurrent.x - selectionStart.x),
                                height: Math.abs(selectionCurrent.y - selectionStart.y)
                            }}
                        />
                    )}

                    <ConnectionLayer
                        connections={data.connections}
                        items={data.items}
                        connecting={connecting}
                        onDeleteConnection={(e, id) => {
                            e.stopPropagation();
                            setData({
                                ...data,
                                connections: data.connections.filter(c => c.id !== id)
                            });
                        }}
                    />

                    {data.items.map((item) => (
                        <Card
                            key={item.id}
                            item={item}
                            isSelected={selectedIds.includes(item.id)}
                            isDragging={dragging?.itemsData?.some(d => d.id === item.id)}
                            onMouseDown={handleMouseDownOnItem}
                            onDelete={deleteItem}
                            onUpdateContent={(id, content) => updateItem(id, { content })}
                            onUpdateTitle={(id, title) => updateItem(id, { title })}
                            onContextMenu={(e, id) => {
                                e.preventDefault();
                                setContextMenu({ x: e.clientX, y: e.clientY, itemId: id });
                            }}
                            onStartConnection={startConnection}
                            onCompleteConnection={completeConnection}
                            onInputFocus={handleInputFocus}
                            onInputBlur={handleInputBlur}
                        />
                    ))}
                </div>
            </div>

            {contextMenu && (
                <ContextMenu
                    {...contextMenu}
                    onClose={() => setContextMenu(null)}
                    onDuplicate={duplicateItem}
                    onClearContent={(id) => updateItem(id, { content: '', title: '' })}
                    onChangeColor={(id, color) => {
                        updateItem(id, { color });
                        setContextMenu(null);
                    }}
                />
            )}
        </div>
    );
}
