import { useEffect, useState } from "react";

/** Whether a media query matches, following it as the window changes; false where the browser has none. */
export function useMedia(query: string): boolean {
    const [matches, setMatches] = useState(() => (typeof matchMedia === "function" ? matchMedia(query).matches : false));
    useEffect(() => {
        if (typeof matchMedia !== "function") return;
        const media = matchMedia(query);
        const change = () => setMatches(media.matches);
        change();
        media.addEventListener("change", change);
        return () => media.removeEventListener("change", change);
    }, [query]);
    return matches;
}
