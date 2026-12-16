import { Button } from '@repo/ui';
import { Link } from '@tanstack/react-router';

/** Router-wide 404. */
export function AppNotFound() {
    return (
        <div className="flex flex-col items-start gap-3 p-6">
            <p className="m-0 text-body text-fg">That screen does not exist, or has moved.</p>
            <Button asChild size="sm">
                <Link to="/">Go home</Link>
            </Button>
        </div>
    );
}
