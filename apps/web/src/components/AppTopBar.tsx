import { toApiError } from '@repo/api-client';
import { DropdownMenuItem, TopBar, TopBarProfile, toast } from '@repo/ui';
import { initials } from '@repo/utils';
import { LogOut } from 'lucide-react';
import { useLogoutMutation, useSession } from '@/session';

export function AppTopBar() {
    const { account, role } = useSession();
    const logout = useLogoutMutation();

    const signOut = async () => {
        try {
            await logout.mutateAsync();
        } catch (error) {
            toast(toApiError(error).message);
        }
    };

    return (
        <TopBar>
            <span className="flex-1" />
            <TopBarProfile
                name={account.name}
                roleLabel={role.label}
                email={account.email}
                initials={initials(account.name)}
            >
                <DropdownMenuItem variant="destructive" disabled={logout.isPending} onSelect={() => void signOut()}>
                    <LogOut />
                    Sign out
                </DropdownMenuItem>
            </TopBarProfile>
        </TopBar>
    );
}
