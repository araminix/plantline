import { useCallback, useState } from "react";

/** Undo and redo over immutable states. A preview (a drag in progress) is not a step; its commit is. */
export interface History<T> {
    past: T[];
    present: T;
    future: T[];
}

const LIMIT = 100;

/** The new state becomes one undo step; `base` is the state to return to (the state before a drag's previews). */
export const commit = <T>(history: History<T>, next: T, base: T = history.present): History<T> => ({
    past: [...history.past, base].slice(-LIMIT),
    present: next,
    future: [],
});

export const preview = <T>(history: History<T>, next: T): History<T> => ({ ...history, present: next });

export const rewrite = <T>(history: History<T>, change: (state: T) => T): History<T> => ({
    past: history.past.map(change),
    present: change(history.present),
    future: history.future.map(change),
});

export function undo<T>(history: History<T>): History<T> {
    const previous = history.past.at(-1);
    if (previous === undefined) return history;
    return { past: history.past.slice(0, -1), present: previous, future: [history.present, ...history.future] };
}

export function redo<T>(history: History<T>): History<T> {
    const [next, ...future] = history.future;
    if (next === undefined) return history;
    return { past: [...history.past, history.present], present: next, future };
}

export function useHistory<T>(initial: () => T) {
    const [history, setHistory] = useState<History<T>>(() => ({ past: [], present: initial(), future: [] }));
    // Counts the changes worth saving: a step, an undo, a redo or a new document, never a preview
    const [version, setVersion] = useState(0);
    const step = useCallback((change: (h: History<T>) => History<T>) => {
        setHistory(change);
        setVersion((v) => v + 1);
    }, []);
    return {
        state: history.present,
        version,
        canUndo: history.past.length > 0,
        canRedo: history.future.length > 0,
        commit: useCallback((next: T, base?: T) => step((h) => commit(h, next, base)), [step]),
        preview: useCallback((next: T) => setHistory((h) => preview(h, next)), []),
        /** Changes every state, past and future too, without adding a step: what is set outside the document's history. */
        rewrite: useCallback((change: (state: T) => T) => setHistory((h) => rewrite(h, change)), []),
        undo: useCallback(() => step(undo), [step]),
        redo: useCallback(() => step(redo), [step]),
        /** A new document: no undo back into the old one. */
        reset: useCallback((next: T) => step(() => ({ past: [], present: next, future: [] })), [step]),
    };
}
