'use client';
// Force rebuild for Next.js to detect new directory

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/types';
import { HomeStudentOverview } from '@/components/dashboards/HomeStudentOverview';
import { HomeClubAdminOverview } from '@/components/dashboards/HomeClubAdminOverview';
import { HomeCollegeAdminOverview } from '@/components/dashboards/HomeCollegeAdminOverview';

export default function HomePage() {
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
                    <p className="text-muted-foreground animate-pulse text-lg">Loading your home...</p>
                </div>
            </div>
        );
    }

    if (role === 'college_admin') {
        return <HomeCollegeAdminOverview />;
    } else if (role === 'club_admin' || role === 'club_member') {
        return <HomeClubAdminOverview userRole={role} />;
    } else {
        return <HomeStudentOverview />;
    }
}
