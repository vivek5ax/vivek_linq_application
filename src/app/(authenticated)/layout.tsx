import Sidebar from '@/components/Sidebar';
import ClubApprovalGate from '@/components/ClubApprovalGate';

export default function AuthenticatedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
            <Sidebar />
            <main style={{ flex: 1, height: '100vh', overflowY: 'auto' }}>
                {children}
            </main>
            <ClubApprovalGate />
        </div>
    );
}
