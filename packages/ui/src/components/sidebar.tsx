// Structure from shadcn/ui new-york-v4 "sidebar" (fetched 2026-11-10); styles from the design system board.
import { ChevronsLeft, ChevronsUpDown } from 'lucide-react';
import { Slot } from 'radix-ui';
import {
    type ComponentProps,
    createContext,
    forwardRef,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { useIsMobile } from '../hooks/use-mobile';
import { cn } from '../lib/cn';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

const SIDEBAR_STORAGE_KEY = 'ds.sidebar';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

type SidebarContextProps = {
    state: 'expanded' | 'collapsed';
    open: boolean;
    setOpen: (open: boolean) => void;
    isMobile: boolean;
    toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextProps | null>(null);

function useSidebar() {
    const context = useContext(SidebarContext);
    if (!context) throw new Error('useSidebar must be used within a SidebarProvider.');
    return context;
}

function readStored(fallback: boolean) {
    try {
        const value = localStorage.getItem(SIDEBAR_STORAGE_KEY);
        return value === null ? fallback : value === 'expanded';
    } catch {
        return fallback;
    }
}

/**
 * Holds expanded/collapsed, remembered per person (localStorage).
 * Below 860px the sidebar is always the collapsed rail; there is no drawer. ⌘B / Ctrl+B toggles.
 */
function SidebarProvider({
    defaultOpen = true,
    open: openProp,
    onOpenChange: setOpenProp,
    className,
    children,
    ...props
}: ComponentProps<'div'> & { defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void }) {
    const isMobile = useIsMobile();
    const [_open, _setOpen] = useState(() => readStored(defaultOpen));
    const open = (openProp ?? _open) && !isMobile;

    const controlled = openProp !== undefined;
    const setOpen = useCallback(
        (value: boolean) => {
            setOpenProp?.(value);
            // Only the uncontrolled (app) sidebar owns the person's saved preference.
            if (controlled) return;
            _setOpen(value);
            try {
                localStorage.setItem(SIDEBAR_STORAGE_KEY, value ? 'expanded' : 'collapsed');
            } catch {
                // Storage blocked: the choice lasts for this page only.
            }
        },
        [setOpenProp, controlled],
    );

    const toggleSidebar = useCallback(() => {
        if (!isMobile) setOpen(!open);
    }, [isMobile, open, setOpen]);

    useEffect(() => {
        // One ⌘B owner per page: controlled providers (previews, galleries) don't bind it.
        if (controlled) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                toggleSidebar();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleSidebar, controlled]);

    const state = open ? 'expanded' : 'collapsed';
    const value = useMemo(
        () => ({ state, open, setOpen, isMobile, toggleSidebar }) as const,
        [state, open, setOpen, isMobile, toggleSidebar],
    );

    return (
        <SidebarContext.Provider value={value}>
            <TooltipProvider delayDuration={0}>
                <div
                    data-slot="sidebar-wrapper"
                    className={cn('flex h-full min-h-0 w-full bg-page', className)}
                    {...props}
                >
                    {children}
                </div>
            </TooltipProvider>
        </SidebarContext.Provider>
    );
}

/** Board/Sidebar screen: white, 1px right rule, 16px 12px 14px; 192px expanded, 64px collapsed (icons only). */
function Sidebar({ className, children, ...props }: ComponentProps<'aside'>) {
    const { state } = useSidebar();
    return (
        <aside
            data-slot="sidebar"
            data-state={state}
            className={cn(
                'group/sidebar flex h-full w-sidebar-expanded flex-none flex-col gap-0.5 overflow-hidden border-r border-line-subtle bg-surface px-3 pt-4 pb-3.5 text-body text-fg-body transition-[width] duration-fast data-[state=collapsed]:w-sidebar-collapsed',
                className,
            )}
            {...props}
        >
            {children}
        </aside>
    );
}

/** Logo and the workspace switcher. */
function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="sidebar-header" className={cn('flex flex-col gap-2.5 pb-3', className)} {...props} />;
}

function SidebarContent({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="sidebar-content"
            className={cn('flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto', className)}
            {...props}
        />
    );
}

function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="sidebar-footer" className={cn('flex flex-col pt-3.5', className)} {...props} />;
}

function SidebarGroup({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="sidebar-group" className={cn('flex w-full min-w-0 flex-col', className)} {...props} />;
}

/** "SETTINGS": 10.5px semibold, tracked, muted. Hidden on the collapsed rail. */
function SidebarGroupLabel({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="sidebar-group-label"
            className={cn(
                'px-2.5 pt-3 pb-1 text-[10.5px] font-semibold tracking-[0.04em] whitespace-nowrap text-fg-muted uppercase group-data-[state=collapsed]/sidebar:hidden',
                className,
            )}
            {...props}
        />
    );
}

function SidebarMenu({ className, ...props }: ComponentProps<'ul'>) {
    return (
        <ul
            data-slot="sidebar-menu"
            className={cn('m-0 flex w-full min-w-0 list-none flex-col gap-0.5 p-0', className)}
            {...props}
        />
    );
}

function SidebarMenuItem(props: ComponentProps<'li'>) {
    return <li data-slot="sidebar-menu-item" {...props} />;
}

const menuButton =
    'flex h-control-md w-full items-center gap-2.5 overflow-hidden rounded-sm px-2.5 text-left whitespace-nowrap text-fg-body no-underline transition-colors duration-fast hover:bg-field [&>svg]:size-4 [&>svg]:shrink-0 data-[active=true]:bg-selected data-[active=true]:font-semibold data-[active=true]:text-fg-selected group-data-[state=collapsed]/sidebar:mx-auto group-data-[state=collapsed]/sidebar:w-control-md group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0 group-data-[state=collapsed]/sidebar:[&>span]:sr-only';

/**
 * Board `.nav-i`: 34px, 8px corners, 16px icon, 10px gap. Active: bg.selected tint, text.selected, semibold;
 * never a filled pill. Wrap the label in a `<span>`: on the rail it becomes a tooltip. `asChild` for router links.
 */
const SidebarMenuButton = forwardRef<
    HTMLButtonElement,
    ComponentProps<'button'> & { asChild?: boolean; isActive?: boolean; tooltip?: ReactNode }
>(function SidebarMenuButton({ asChild = false, isActive = false, tooltip, className, ...props }, ref) {
    const { state } = useSidebar();
    const Comp = asChild ? Slot.Root : 'button';
    const button = (
        <Comp
            ref={ref}
            data-slot="sidebar-menu-button"
            data-active={isActive}
            aria-current={isActive ? 'page' : undefined}
            className={cn(menuButton, className)}
            {...props}
        />
    );
    if (!tooltip) return button;
    // Always wrapped (content hidden when expanded) so toggling doesn't remount the button and drop focus.
    return (
        <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent side="right" hidden={state !== 'collapsed'}>
                {tooltip}
            </TooltipContent>
        </Tooltip>
    );
});

/** The "Collapse" item at the bottom; flips to point right on the rail. Hidden below 860px (the rail is forced). */
function SidebarTrigger({ className, onClick, ...props }: ComponentProps<'button'>) {
    const { toggleSidebar, state, isMobile } = useSidebar();
    if (isMobile) return null;
    const label = state === 'expanded' ? 'Collapse' : 'Expand';
    return (
        <SidebarMenuButton
            data-slot="sidebar-trigger"
            tooltip={label}
            aria-expanded={state === 'expanded'}
            className={className}
            onClick={(event) => {
                onClick?.(event);
                toggleSidebar();
            }}
            {...props}
        >
            <ChevronsLeft className="transition-transform duration-fast group-data-[state=collapsed]/sidebar:rotate-180" />
            <span>{label}</span>
        </SidebarMenuButton>
    );
}

/**
 * Board workspace block: 44px, 1px border, 8px corners; 24px initials square, "Workspace" over its name.
 * Wrap it in a DropdownMenuTrigger when the person has more than one workspace; pass `static` when they don't,
 * which renders a plain block with no chevron (not a disabled button: nothing to click, nothing greyed out).
 * No tooltip on the rail: it would swallow the trigger's props; the name stays as screen-reader text.
 */
const SidebarSwitcher = forwardRef<
    HTMLButtonElement,
    ComponentProps<'button'> & { initials: string; label?: ReactNode; name: ReactNode; static?: boolean }
>(function SidebarSwitcher(
    { initials, label = 'Workspace', name, static: isStatic = false, className, ...props },
    ref,
) {
    const classes = cn(
        'flex h-11 w-full items-center gap-2 rounded-sm border border-line bg-surface px-2 text-left text-fg',
        'group-data-[state=collapsed]/sidebar:mx-auto group-data-[state=collapsed]/sidebar:size-control-md group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0',
        !isStatic && 'transition-colors duration-fast hover:bg-row-hover',
        className,
    );
    const content = (
        <>
            <span
                aria-hidden="true"
                className="flex size-6 flex-none items-center justify-center rounded-xs bg-selected text-[10.5px] font-semibold text-fg-selected"
            >
                {initials}
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight group-data-[state=collapsed]/sidebar:sr-only">
                {label != null && <span className="truncate text-[10.5px] text-fg-muted">{label}</span>}
                <b className="truncate text-[12.5px] font-semibold">{name}</b>
            </span>
        </>
    );
    if (isStatic) {
        return (
            <div data-slot="sidebar-switcher" className={classes}>
                {content}
            </div>
        );
    }
    return (
        <button ref={ref} type="button" data-slot="sidebar-switcher" className={classes} {...props}>
            {content}
            <ChevronsUpDown
                aria-hidden="true"
                className="size-[13px] flex-none text-fg-muted group-data-[state=collapsed]/sidebar:hidden"
            />
        </button>
    );
});

/** The main column beside the sidebar: TopBar, PageHeader, then the scrolling content. */
function SidebarInset({ className, ...props }: ComponentProps<'main'>) {
    return (
        <main
            data-slot="sidebar-inset"
            className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-page', className)}
            {...props}
        />
    );
}

export {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarSwitcher,
    SidebarTrigger,
    useSidebar,
};
