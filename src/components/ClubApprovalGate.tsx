'use client';

import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { Club, UserProfile } from '@/types';
import { collection, doc, getDoc, getDocs, onSnapshot, query, where, updateDoc } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';

export default function ClubApprovalGate() {
    const { user } = useAuth();
    const [blocked, setBlocked] = useState(false);
    const [club, setClub] = useState<Club | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [adminProfile, setAdminProfile] = useState<(UserProfile & { uid: string }) | null>(null);
    const [collegeAdminProfile, setCollegeAdminProfile] = useState<any>(null);

    const gateCopy = useMemo(() => {
        if (!club) {
            return {
                title: 'Approval pending',
                message: 'Your account is being prepared. Please wait for final approval.'
            };
        }

        if (userProfile?.role === 'club_member' || adminProfile) {
            return {
                title: 'Club Admin Approval Pending',
                message: `Your account for ${club.name} is waiting for approval from your club admin. Once approved, full access will appear automatically.`
            };
        }

        return {
            title: 'You need final approval from the college admin',
            message: `Your club ${club.name} is not fully activated yet. Once the college admin approves it, full club access will appear automatically.`
        };
    }, [club, userProfile?.role, adminProfile]);

    useEffect(() => {
        if (!user) {
            setBlocked(false);
            setClub(null);
            setUserProfile(null);
            setAdminProfile(null);
            return;
        }

        let unsubUser: (() => void) | undefined;
        let unsubClub: (() => void) | undefined;
        let cancelled = false;

        const attachClubListener = async (profile: UserProfile | null, currentEmail?: string | null) => {
            if (unsubClub) {
                unsubClub();
                unsubClub = undefined;
            }

            const clubId = profile?.clubId;
            const clubEmail = currentEmail || user.email || null;

            let clubRef: ReturnType<typeof doc> | null = null;

            if (clubId) {
                clubRef = doc(db, 'clubs', clubId);
            } else if (clubEmail) {
                const clubsRef = collection(db, 'clubs');
                if (profile?.role === 'club_admin') {
                    const snap = await getDocs(query(clubsRef, where('clubAdminEmail', '==', clubEmail.trim().toLowerCase())));
                    if (!snap.empty) {
                        clubRef = doc(db, 'clubs', snap.docs[0].id);
                        try { await updateDoc(doc(db, 'users', user.uid), { clubId: snap.docs[0].id, clubName: snap.docs[0].data().name || '' }); } catch (e) {}
                    }
                } else if (profile?.role === 'club_member') {
                    const snap = await getDocs(clubsRef);
                    for (const clubDoc of snap.docs) {
                        const data = clubDoc.data();
                        const members = data.members || [];
                        const mIndex = members.findIndex((m: any) => 
                            m.uid === user.uid || 
                            (m.email && clubEmail && m.email.trim().toLowerCase() === clubEmail.trim().toLowerCase())
                        );
                        if (mIndex !== -1) {
                            clubRef = doc(db, 'clubs', clubDoc.id);
                            try { await updateDoc(doc(db, 'users', user.uid), { clubId: clubDoc.id, clubName: data.name || '' }); } catch (e) {}
                            
                            if (!members[mIndex].uid || members[mIndex].status === 'PENDING_SIGNUP') {
                                members[mIndex].uid = user.uid;
                                if (members[mIndex].status === 'PENDING_SIGNUP') members[mIndex].status = 'PENDING_APPROVAL';
                                try { await updateDoc(clubRef!, { members }); } catch (e) {}
                            }
                            break;
                        }
                    }
                }
            }

            if (!clubRef) {
                if (!cancelled) {
                    setBlocked(profile?.role === 'club_admin' || profile?.role === 'club_member');
                    setClub(null);
                    setAdminProfile(null);
                }
                return;
            }

            unsubClub = onSnapshot(clubRef, async (clubSnap) => {
                if (!clubSnap.exists()) {
                    if (!cancelled) {
                        setBlocked(false);
                        setClub(null);
                    }
                    return;
                }

                const clubData = { id: clubSnap.id, ...clubSnap.data() } as Club;
                const isApproved = clubData.approvalStatus === 'ACTIVE' && clubData.adminIds?.includes(user.uid);
                
                let memberApproved = false;
                if (profile?.role === 'club_member') {
                    const members = clubData.members || [];
                    const mIndex = members.findIndex((m: any) => 
                        m.uid === user.uid || 
                        (m.email && user.email && m.email.trim().toLowerCase() === user.email.trim().toLowerCase())
                    );
                    
                    if (mIndex !== -1) {
                        let needsUpdate = false;
                        if (!members[mIndex].uid) {
                            members[mIndex].uid = user.uid;
                            needsUpdate = true;
                        }
                        if (members[mIndex].status === 'PENDING_SIGNUP') {
                            members[mIndex].status = 'PENDING_APPROVAL';
                            needsUpdate = true;
                        }
                        
                        if (needsUpdate) {
                            try { await updateDoc(clubRef!, { members }); } catch(e) {}
                        }

                        memberApproved = members[mIndex].status === 'APPROVED';
                    }
                }

                if (!cancelled) {
                    setClub(clubData);
                    if (profile?.role === 'club_admin') {
                        setBlocked(!isApproved && (profile?.role === 'club_admin' || user.email === clubData.clubAdminEmail));
                    } else if (profile?.role === 'club_member') {
                        setBlocked(!memberApproved);
                    }
                }

                if (clubData.clubAdminUid) {
                    const pendingDoc = await getDoc(doc(db, 'users', clubData.clubAdminUid));
                    if (pendingDoc.exists() && !cancelled) {
                        setAdminProfile({ ...(pendingDoc.data() as UserProfile), uid: pendingDoc.id });
                    }
                } else if (clubData.clubAdminEmail) {
                    const usersRef = collection(db, 'users');
                    const userSnap = await getDocs(query(usersRef, where('email', '==', clubData.clubAdminEmail)));
                    if (!userSnap.empty && !cancelled) {
                        setAdminProfile({ ...(userSnap.docs[0].data() as UserProfile), uid: userSnap.docs[0].id });
                    }
                }

                if (clubData.createdBy) {
                    const creatorDoc = await getDoc(doc(db, 'users', clubData.createdBy));
                    if (creatorDoc.exists() && !cancelled) {
                        setCollegeAdminProfile(creatorDoc.data());
                    }
                } else {
                    const usersRef = collection(db, 'users');
                    const qAdmin = query(usersRef, where('role', '==', 'college_admin'), where('homeCollegeId', '==', clubData.collegeId === 'Global_College' ? 'CMRIT' : clubData.collegeId));
                    const adminSnap = await getDocs(qAdmin);
                    if (!adminSnap.empty && !cancelled) {
                        setCollegeAdminProfile(adminSnap.docs[0].data());
                    }
                }
            });
        };

        unsubUser = onSnapshot(doc(db, 'users', user.uid), async (snap) => {
            if (!snap.exists()) {
                if (!cancelled) {
                    setBlocked(false);
                    setClub(null);
                    setAdminProfile(null);
                }
                const { signOut } = await import('firebase/auth');
                const { auth } = await import('@/lib/firebase');
                await signOut(auth);
                return;
            }

            const profile = snap.data() as UserProfile;
            if (!cancelled) {
                setUserProfile(profile);
            }
            if (!profile || (profile.role !== 'club_admin' && profile.role !== 'club_member')) {
                if (!cancelled) {
                    setBlocked(false);
                    setClub(null);
                    setAdminProfile(null);
                }
                return;
            }

            await attachClubListener(profile, user.email);
        });

        return () => {
            cancelled = true;
            unsubUser?.();
            unsubClub?.();
        };
    }, [user]);

    if (!blocked) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: 'radial-gradient(circle at top, rgba(59,130,246,0.15), rgba(0,0,0,0.85) 60%)', backdropFilter: 'blur(12px)' }}>
            <div style={{ width: '100%', maxWidth: '740px', borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(var(--fg-rgb),0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', background: 'linear-gradient(145deg, rgba(18,18,20,0.98), rgba(23,23,27,0.96))' }}>
                {!club ? (
                    <div style={{ padding: '60px 40px', textAlign: 'center' }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: '20px', filter: 'drop-shadow(0 4px 10px rgba(var(--fg-rgb),0.1))' }}>👻</div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px', color: 'var(--fg)' }}>Waiting for Assignment</h2>
                        <p style={{ opacity: 0.7, lineHeight: 1.6, maxWidth: '400px', margin: '0 auto', fontSize: '1.05rem' }}>
                            You have not been assigned to any club yet. Please ask your administrator to add your email address to the system before you can access the dashboard.
                        </p>
                    </div>
                ) : (
                    <>
                        <div style={{ padding: '24px 28px 16px', borderBottom: '1px solid rgba(var(--fg-rgb),0.06)' }}>
                            <div style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 800, marginBottom: '8px' }}>Approval required</div>
                            <h2 style={{ fontSize: '1.6rem', lineHeight: 1.2, fontWeight: 800, marginBottom: '8px' }}>{gateCopy.title}</h2>
                            <p style={{ opacity: 0.82, maxWidth: '640px', lineHeight: 1.6, fontSize: '0.95rem' }}>{gateCopy.message}</p>
                        </div>

                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', padding: '20px 28px 28px' }}>
                    <div style={{ padding: '20px', borderRadius: '18px', border: '1px solid rgba(var(--fg-rgb),0.08)', background: 'linear-gradient(180deg, rgba(59,130,246,0.10), rgba(var(--fg-rgb),0.03))' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                            <div style={{ width: '54px', height: '54px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59,130,246,0.18)', fontSize: '1.5rem' }}>🏫</div>
                            <div>
                                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#f59e0b', fontWeight: 800, marginBottom: '4px' }}>{club?.approvalStatus || 'PENDING'}</div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2px' }}>{club?.name || 'Club'}</h3>
                                <p style={{ opacity: 0.7, fontSize: '0.85rem' }}>{club?.collegeId || 'College not set'}</p>
                            </div>
                        </div>
                        <p style={{ opacity: 0.8, lineHeight: 1.6, fontSize: '0.9rem' }}>{club?.description || 'Your club is waiting for the college admin to approve the assigned club admin account.'}</p>
                    </div>

                    <aside style={{ padding: '20px', borderRadius: '18px', border: '1px solid rgba(var(--fg-rgb),0.08)', background: 'rgba(var(--fg-rgb),0.04)' }}>
                        <div style={{ fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 800, marginBottom: '14px' }}>
                            {userProfile?.role === 'club_member' ? 'Club Admin' : 'College Admin'}
                        </div>
                        
                        {(userProfile?.role === 'club_member' && adminProfile) ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.9), rgba(168,85,247,0.75))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.2rem' }}>
                                        {(adminProfile.displayName || adminProfile.email || '?').slice(0, 1).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '2px' }}>{adminProfile.displayName || 'Club Admin'}</h4>
                                        <p style={{ opacity: 0.75, fontSize: '0.85rem' }}>{adminProfile.email}</p>
                                    </div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.18)', color: '#93c5fd', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '10px' }}>
                                    Your club member account will be verified and approved by the club admin.
                                </div>
                            </>
                        ) : collegeAdminProfile ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.9), rgba(168,85,247,0.75))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.2rem' }}>
                                        {(collegeAdminProfile.displayName || collegeAdminProfile.email || '?').slice(0, 1).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '2px' }}>{collegeAdminProfile.displayName || 'College Admin'}</h4>
                                        <p style={{ opacity: 0.75, fontSize: '0.85rem' }}>{collegeAdminProfile.email}</p>
                                    </div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.06)', marginBottom: '14px', display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ fontSize: '0.65rem', opacity: 0.55, textTransform: 'uppercase', marginBottom: '2px' }}>College</div>
                                        <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{club?.collegeId === 'Global_College' ? 'CMRIT' : club?.collegeId || 'N/A'}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.65rem', opacity: 0.55, textTransform: 'uppercase', marginBottom: '2px' }}>Phone</div>
                                        <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{collegeAdminProfile.phone || 'N/A'}</div>
                                    </div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.18)', color: '#93c5fd', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '10px' }}>
                                    Your profile will be verified by the college admin and then your club admin access gets approved.
                                </div>
                            </>
                        ) : (
                            <p style={{ opacity: 0.75, lineHeight: 1.6, fontSize: '0.9rem', marginBottom: '14px' }}>Admin details are not available yet.</p>
                        )}
                        <div style={{ padding: '10px 12px', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.08)', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: '0.65rem', opacity: 0.55, textTransform: 'uppercase' }}>Club Created At</div>
                            <div style={{ fontWeight: 700 }}>{club?.createdAt ? new Date(club.createdAt).toLocaleDateString() : 'N/A'}</div>
                        </div>
                    </aside>
                </div>
                </>
                )}
            </div>
        </div>
    );
}
