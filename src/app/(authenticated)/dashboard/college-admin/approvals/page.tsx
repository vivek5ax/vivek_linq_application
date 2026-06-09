'use client';

import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { Club, UserProfile } from '@/types';
import { collection, getDocs, query, where } from 'firebase/firestore';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type ApprovalItem = {
    club: Club;
    adminUser: (UserProfile & { uid: string }) | null;
};

export default function CollegeAdminApprovalsPage() {
    const { user } = useAuth();
    const [items, setItems] = useState<ApprovalItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                const clubsRef = collection(db, 'clubs');
                const snap = await getDocs(query(clubsRef, where('createdBy', '==', user.uid)));
                const loaded = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Club[];

                const pendingClubs = loaded.filter((club) => club.approvalStatus === 'PENDING');
                const resolvedItems = await Promise.all(
                    pendingClubs.map(async (club) => {
                        const email = club.clubAdminEmail;
                        if (!email) return { club, adminUser: null };

                        const usersRef = collection(db, 'users');
                        const userSnap = await getDocs(query(usersRef, where('email', '==', email)));
                        if (userSnap.empty) return { club, adminUser: null };

                        return {
                            club,
                            adminUser: { ...(userSnap.docs[0].data() as UserProfile), uid: userSnap.docs[0].id }
                        };
                    })
                );

                setItems(resolvedItems);
            } catch (error) {
                console.error('Failed to load pending clubs', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px 80px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '10px' }}>Pending Club Approvals</h1>
                    <p style={{ opacity: 0.65 }}>Review clubs created by you and approve the assigned club admin after signup.</p>
                </div>

                {loading ? (
                    <div>Loading...</div>
                ) : items.length === 0 ? (
                    <div style={{ padding: '32px', borderRadius: '20px', border: '1px dashed rgba(var(--fg-rgb),0.15)', background: 'rgba(var(--fg-rgb),0.03)' }}>
                        No pending approvals right now.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '18px' }}>
                        {items.map(({ club, adminUser }) => (
                            <Link key={club.id} href={`/dashboard/college-admin/approvals/${club.id}`} style={{ display: 'block', padding: '24px', borderRadius: '20px', background: 'rgba(var(--fg-rgb),0.04)', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
                                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '18px', alignItems: 'stretch' }}>
                                    <div style={{ borderRadius: '18px', background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(var(--fg-rgb),0.03))', border: '1px solid rgba(var(--fg-rgb),0.08)', padding: '18px' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#f59e0b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '8px' }}>Pending</div>
                                        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '8px' }}>{club.name}</h2>
                                        <p style={{ opacity: 0.72, lineHeight: 1.6, marginBottom: '12px' }}>{club.description || 'No description provided.'}</p>
                                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                            <span style={{ padding: '6px 10px', borderRadius: '999px', background: 'rgba(var(--fg-rgb),0.06)', fontSize: '0.82rem' }}>{club.collegeId}</span>
                                            <span style={{ padding: '6px 10px', borderRadius: '999px', background: 'rgba(245,158,11,0.12)', fontSize: '0.82rem', color: '#f59e0b' }}>{club.approvalStatus || 'PENDING'}</span>
                                        </div>
                                    </div>

                                    <div style={{ borderRadius: '18px', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.08)', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem' }}>
                                                {(adminUser?.displayName || adminUser?.email || club.clubAdminEmail || '?').slice(0, 1).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#93c5fd', fontWeight: 800, marginBottom: '5px' }}>Assigned Club Admin</div>
                                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{adminUser?.displayName || 'Pending Admin'}</h3>
                                            </div>
                                        </div>

                                        <div style={{ marginTop: '14px', display: 'grid', gap: '8px', fontSize: '0.92rem', opacity: 0.86 }}>
                                            <div><span style={{ opacity: 0.65 }}>Email:</span> {adminUser?.email || club.clubAdminEmail || 'Not set'}</div>
                                            <div><span style={{ opacity: 0.65 }}>Role:</span> {adminUser?.role || 'club_admin'}</div>
                                            <div><span style={{ opacity: 0.65 }}>College:</span> {adminUser?.homeCollegeId || club.collegeId || 'Not set'}</div>
                                        </div>

                                        <div style={{ marginTop: '18px', color: '#3b82f6', fontWeight: 800 }}>Open approval</div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
