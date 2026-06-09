'use client';

import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { Club, UserProfile } from '@/types';
import { arrayUnion, collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ClubApprovalDetailPage() {
    const { user } = useAuth();
    const params = useParams<{ clubId: string }>();
    const router = useRouter();
    const [club, setClub] = useState<Club | null>(null);
    const [adminUser, setAdminUser] = useState<(UserProfile & { uid: string }) | null>(null);
    const [creatorName, setCreatorName] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);

    useEffect(() => {
        if (!user || !params.clubId) return;

        const fetchData = async () => {
            try {
                const clubSnap = await getDoc(doc(db, 'clubs', params.clubId));
                if (!clubSnap.exists()) return;

                const clubData = { id: clubSnap.id, ...clubSnap.data() } as Club;
                setClub(clubData);

                if (clubData.createdBy) {
                    const creatorDoc = await getDoc(doc(db, 'users', clubData.createdBy));
                    if (creatorDoc.exists()) {
                        setCreatorName((creatorDoc.data() as UserProfile).displayName || clubData.createdBy);
                    }
                }

                if (clubData.clubAdminUid) {
                    const pendingDoc = await getDoc(doc(db, 'users', clubData.clubAdminUid));
                    if (pendingDoc.exists()) {
                        setAdminUser({ ...(pendingDoc.data() as UserProfile), uid: pendingDoc.id });
                    }
                } else if (clubData.clubAdminEmail) {
                    const email = clubData.clubAdminEmail;
                    const usersRef = collection(db, 'users');
                    const userSnap = await getDocs(query(usersRef, where('email', '==', email)));
                    if (!userSnap.empty) {
                        setAdminUser({ ...(userSnap.docs[0].data() as UserProfile), uid: userSnap.docs[0].id });
                    }
                }
            } catch (error) {
                console.error('Failed to load club approval data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, params.clubId]);

    const handleApprove = async () => {
        if (!club || !adminUser || !user) return;
        setApproving(true);

        try {
            await updateDoc(doc(db, 'clubs', club.id), {
                approvalStatus: 'ACTIVE',
                approvedBy: user.uid,
                approvedAt: Date.now(),
                adminIds: arrayUnion(adminUser.uid)
            });

            await updateDoc(doc(db, 'users', adminUser.uid), {
                role: 'club_admin',
                clubId: club.id,
                clubName: club.name
            });

            router.push('/dashboard/college-admin/approvals');
        } catch (error) {
            console.error('Failed to approve club admin', error);
        } finally {
            setApproving(false);
        }
    };

    if (loading) {
        return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
    }

    if (!club) {
        return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Club not found</div>;
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 80px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '10px' }}>Club Approval</h1>
                    <p style={{ opacity: 0.65 }}>Review the club details and approve the assigned club admin when ready.</p>
                </div>

                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.9fr', gap: '24px', alignItems: 'start' }}>
                    <section style={{ background: 'rgba(var(--fg-rgb),0.04)', border: '1px solid rgba(var(--fg-rgb),0.08)', borderRadius: '24px', padding: '28px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'rgba(59,130,246,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                                🏫
                            </div>
                            <div>
                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#f59e0b', fontWeight: 700, marginBottom: '6px' }}>{club.approvalStatus || 'PENDING'}</div>
                                <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '4px' }}>{club.name}</h2>
                                <p style={{ opacity: 0.7 }}>{club.collegeId}</p>
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>Club Description</h3>
                            <p style={{ opacity: 0.8, lineHeight: 1.7 }}>{club.description || 'No description provided.'}</p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
                            <div style={{ padding: '16px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.03)', border: '1px solid rgba(var(--fg-rgb),0.06)' }}>
                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '6px' }}>Admin Email</div>
                                <div style={{ fontWeight: 700 }}>{club.clubAdminEmail || 'Not provided'}</div>
                            </div>
                            <div style={{ padding: '16px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.03)', border: '1px solid rgba(var(--fg-rgb),0.06)' }}>
                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '6px' }}>Created By</div>
                                <div style={{ fontWeight: 700 }}>{creatorName || club.createdBy || 'Unknown'}</div>
                            </div>
                        </div>
                    </section>

                    <aside style={{ background: 'linear-gradient(180deg, rgba(59,130,246,0.18), rgba(var(--fg-rgb),0.03))', border: '1px solid rgba(59,130,246,0.25)', borderRadius: '24px', padding: '24px', position: 'sticky', top: '120px' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 700, marginBottom: '10px' }}>Assigned Club Admin</div>
                        {adminUser ? (
                            <>
                                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', marginBottom: '16px' }}>
                                    {(adminUser.displayName || adminUser.email || '?').slice(0, 1).toUpperCase()}
                                </div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>{adminUser.displayName || 'Club Admin'}</h3>
                                <p style={{ opacity: 0.75, marginBottom: '8px' }}>{adminUser.email}</p>
                                <p style={{ opacity: 0.75, marginBottom: '16px' }}>{adminUser.phone || 'No phone provided'}</p>
                                <div style={{ marginBottom: '20px', padding: '14px', borderRadius: '14px', background: 'rgba(var(--fg-rgb),0.06)' }}>
                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '6px' }}>Signed Up At</div>
                                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>{adminUser.createdAt ? new Date(adminUser.createdAt).toLocaleString() : 'N/A'}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#f59e0b', fontStyle: 'italic' }}>
                                        Club Admin is waiting for approval
                                    </div>
                                </div>
                                <button
                                    onClick={handleApprove}
                                    disabled={approving}
                                    style={{ width: '100%', padding: '14px 18px', borderRadius: '14px', border: 'none', background: '#3b82f6', color: 'var(--fg)', fontWeight: 800, cursor: 'pointer', opacity: approving ? 0.7 : 1 }}
                                >
                                    {approving ? 'Approving...' : 'Approve'}
                                </button>
                            </>
                        ) : (
                            <>
                                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.35), rgba(168,85,247,0.25))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', marginBottom: '16px', fontWeight: 900 }}>
                                    {(club.clubAdminEmail || '?').slice(0, 1).toUpperCase()}
                                </div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>Pending Club Admin</h3>
                                <p style={{ opacity: 0.75, marginBottom: '8px' }}>{club.clubAdminEmail || 'Email not provided'}</p>
                                <p style={{ opacity: 0.75, marginBottom: '16px' }}>{club.clubAdminUid ? `UID: ${club.clubAdminUid}` : 'The club admin has not created an account with this email yet.'}</p>
                                <div style={{ marginBottom: '20px', padding: '14px', borderRadius: '14px', background: 'rgba(var(--fg-rgb),0.06)' }}>
                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '6px' }}>Status</div>
                                    <div style={{ fontWeight: 700, color: '#f59e0b' }}>Awaiting Signup</div>
                                </div>
                            </>
                        )}
                    </aside>
                </div>
            </main>
        </div>
    );
}
