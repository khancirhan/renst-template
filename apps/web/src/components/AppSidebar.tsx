import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSwitcher,
    SidebarTrigger,
} from '@repo/ui';
import { initials } from '@repo/utils';
import { Link, useRouterState } from '@tanstack/react-router';
import { NAV_CATALOG, type NavEntry } from '@/lib/nav-catalog';
import { useAccess, useSession } from '@/session';

function NavItems({ entries, pathname }: { entries: NavEntry[]; pathname: string }) {
    return (
        <SidebarMenu>
            {entries.map(({ id, label, icon: Icon, route }) => (
                <SidebarMenuItem key={id}>
                    <SidebarMenuButton asChild isActive={pathname.startsWith(route)} tooltip={label}>
                        <Link to={route}>
                            <Icon strokeWidth={1.7} />
                            <span>{label}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    );
}

/** The sidebar: only the entries this role may view. */
export function AppSidebar() {
    const { tenant } = useSession();
    const { can } = useAccess();
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    const visible = NAV_CATALOG.filter((entry) => entry.permission === null || can(entry.permission));
    const main = visible.filter((entry) => entry.group === 'main');
    const settings = visible.filter((entry) => entry.group === 'settings');

    return (
        <Sidebar>
            <SidebarHeader>
                <SidebarSwitcher static initials={initials(tenant.name)} name={tenant.name} />
            </SidebarHeader>
            <SidebarContent>
                <nav aria-label="Main">
                    <NavItems entries={main} pathname={pathname} />
                    {settings.length > 0 && (
                        <SidebarGroup>
                            <SidebarGroupLabel>Settings</SidebarGroupLabel>
                            <NavItems entries={settings} pathname={pathname} />
                        </SidebarGroup>
                    )}
                </nav>
            </SidebarContent>
            <SidebarFooter>
                <SidebarTrigger />
            </SidebarFooter>
        </Sidebar>
    );
}
