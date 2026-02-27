export const CANVAS_WIDTH = 3000;
export const CANVAS_HEIGHT = 2000;
export const ITEM_WIDTH = 256;

export const ITEM_COLORS = [
    'bg-yellow-50',
    'bg-blue-50',
    'bg-emerald-50',
    'bg-purple-50',
    'bg-pink-50',
    'bg-slate-50',
    'bg-orange-50',
    'bg-rose-50'
];

export const DEFAULT_ITEMS = [
    { id: 1, type: 'text', x: 200, y: 200, content: 'Toplu seçim için boşluğa tıkla ve sürükle!\nMetin kutuları artık içeriğe göre otomatik uzuyor.', color: 'bg-yellow-50' },
    { id: 2, type: 'todo', x: 600, y: 150, content: JSON.stringify([{ text: 'Undo eklendi', done: true }, { text: 'Toplu seçim eklendi', done: true }]), color: 'bg-blue-50' }
];

export const STORAGE_KEY = 'canvas-note-data';
