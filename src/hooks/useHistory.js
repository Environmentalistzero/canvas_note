import { useState, useCallback } from 'react';

/**
 * Custom hook for Undo/Redo functionality
 */
export function useHistory(initialState) {
    const [history, setHistory] = useState({
        past: [],
        present: initialState,
        future: []
    });

    const canUndo = history.past.length > 0;
    const canRedo = history.future.length > 0;

    const undo = useCallback(() => {
        if (!canUndo) return;

        setHistory(prev => {
            const previous = prev.past[prev.past.length - 1];
            const newPast = prev.past.slice(0, prev.past.length - 1);

            return {
                past: newPast,
                present: previous,
                future: [prev.present, ...prev.future]
            };
        });
    }, [canUndo]);

    const redo = useCallback(() => {
        if (!canRedo) return;

        setHistory(prev => {
            const next = prev.future[0];
            const newFuture = prev.future.slice(1);

            return {
                past: [...prev.past, prev.present],
                present: next,
                future: newFuture
            };
        });
    }, [canRedo]);

    const set = useCallback((newPresent) => {
        setHistory(prev => {
            // Don't save if state is identical to present
            if (JSON.stringify(newPresent) === JSON.stringify(prev.present)) {
                return prev;
            }

            return {
                past: [...prev.past, prev.present],
                present: newPresent,
                future: []
            };
        });
    }, []);

    return {
        state: history.present,
        setState: set,
        undo,
        redo,
        canUndo,
        canRedo
    };
}
