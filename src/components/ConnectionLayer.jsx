import React from 'react';
import { ITEM_WIDTH } from '../constants.jsx';

const ConnectionLayer = ({ connections, items, connecting, currentMousePos, onDeleteConnection }) => {
    const drawPath = (startX, startY, endX, endY) => {
        const dx = endX - startX;
        const controlPointOffset = Math.max(Math.abs(dx) / 2, 50);
        return `M ${startX} ${startY} C ${startX + controlPointOffset} ${startY}, ${endX - controlPointOffset} ${endY}, ${endX} ${endY}`;
    };

    return (
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-10">
            {connections.map(conn => {
                const fromItem = items.find(i => i.id === conn.from);
                const toItem = items.find(i => i.id === conn.to);
                if (!fromItem || !toItem) return null;

                const fromEl = document.getElementById(`item-${fromItem.id}`);
                const toEl = document.getElementById(`item-${toItem.id}`);
                const fromH = fromEl ? fromEl.offsetHeight : 60;
                const toH = toEl ? toEl.offsetHeight : 60;

                const startX = fromItem.x + ITEM_WIDTH;
                const startY = fromItem.y + (fromH / 2);
                const endX = toItem.x;
                const endY = toItem.y + (toH / 2);

                return (
                    <g key={conn.id} className="pointer-events-auto cursor-pointer group" onClick={(e) => onDeleteConnection(e, conn.id)}>
                        <path d={drawPath(startX, startY, endX, endY)} fill="none" stroke="transparent" strokeWidth="15" />
                        <path d={drawPath(startX, startY, endX, endY)} fill="none" stroke="#94a3b8" strokeWidth="2" className="group-hover:stroke-red-400 transition-colors drop-shadow-sm" />
                        <circle cx={endX - 4} cy={endY} r="4" fill="#94a3b8" className="group-hover:fill-red-400" />
                    </g>
                );
            })}

            {connecting && (() => {
                const fromItem = items.find(i => i.id === connecting.fromId);
                if (!fromItem) return null;
                const fromEl = document.getElementById(`item-${fromItem.id}`);
                const fromH = fromEl ? fromEl.offsetHeight : 60;
                return (
                    <path
                        d={drawPath(fromItem.x + ITEM_WIDTH, fromItem.y + (fromH / 2), connecting.currentX, connecting.currentY)}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        strokeDasharray="5,5"
                    />
                );
            })()}
        </svg>
    );
};

export default React.memo(ConnectionLayer);
