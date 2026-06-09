'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/types';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';
import { ClubAdminDashboard } from '@/components/dashboards/ClubAdminDashboard';
import { CollegeAdminDashboard } from '@/components/dashboards/CollegeAdminDashboard';

export default function DashboardPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [role, setRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            router.push('/login');
            return;
        }

        const fetchRole = async () => {
            try {
                const docRef = doc(db, 'users', user.uid);
                const snap = await getDoc(docRef);

                if (snap.exists()) {
                    const data = snap.data() as UserProfile;
                    setRole(data.role);
                } else {
                    router.push('/onboarding');
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchRole();
    }, [user, authLoading, router]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-muted-foreground animate-pulse text-lg">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (role === 'college_admin') {
        return <CollegeAdminDashboard />;
    } else if (role === 'club_admin' || role === 'club_member') {
        return <ClubAdminDashboard userRole={role} />;
    } else {
        return <StudentDashboard />;
    }
}
