// Structure from shadcn/ui new-york-v4 "use-mobile" (fetched 2026-11-10).
import { useEffect, useState } from 'react';

/** Below 860px the sidebar is forced to its collapsed rail. */
const MOBILE_BREAKPOINT = 860;

export function useIsMobile() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
        const onChange = () => setIsMobile(mql.matches);
        mql.addEventListener('change', onChange);
        onChange();
        return () => mql.removeEventListener('change', onChange);
    }, []);

    return isMobile;
}
