import Sidebar from '@/components/Sidebar';
import ClubApprovalGate from '@/components/ClubApprovalGate';
import MobileHeader from '@/components/MobileHeader';

export default function AuthenticatedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="app-layout" style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
            <MobileHeader />
            <Sidebar />
            <main className="app-main" style={{ flex: 1, position: 'relative' }}>
                {children}
            </main>
            <ClubApprovalGate />
        </div>
    );
}
