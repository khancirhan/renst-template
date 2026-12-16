import { SidebarInset, SidebarProvider } from '@repo/ui';
import { Outlet } from '@tanstack/react-router';
import { AppSidebar } from './AppSidebar';
import { AppTopBar } from './AppTopBar';

/** Every signed-in screen: the sidebar, then the main column with the top bar and the page. */
export function AppLayout() {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="min-w-0">
                <AppTopBar />
                <Outlet />
            </SidebarInset>
        </SidebarProvider>
    );
}
