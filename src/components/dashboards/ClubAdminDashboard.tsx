'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Club, Event } from '@/types';

// Fallback images
const SAMPLE_IMAGES = [
    'https://img.freepik.com/free-vector/cloud-services-isometric-composition-with-small-figures-people-with-computer-screens_1284-30497.jpg?t=st=1767964951~exp=1767968551~hmac=a838f4281bc60e4ece2d61e9552f22de1637384ea5eb3c2d0cd1886d369671af',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80'
];

const getRandomImage = (id: string) => {
    const sum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return SAMPLE_IMAGES[sum % SAMPLE_IMAGES.length];
};

export function ClubAdminDashboard({ userRole: initialUserRole = 'club_admin' }: { userRole?: string }) {
    const { user } = useAuth();
    const router = useRouter();
    const [club, setClub] = useState<Club | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [collegeAdminUser, setCollegeAdminUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showEnded, setShowEnded] = useState(false);
    const [isPendingApproval, setIsPendingApproval] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('Loading...');
    const [userRole, setUserRole] = useState<string>(initialUserRole);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            setLoading(true);

            // Fetch User Role
            const userSnap = await getDoc(doc(db, 'users', user.uid));
            if (userSnap.exists()) {
                setUserRole(userSnap.data().role);
            }

            const profileSnap = await getDoc(doc(db, 'users', user.uid));
            const profile = profileSnap.exists() ? (profileSnap.data() as any) : null;

            let currentClub: Club | null = null;

            if (profile?.clubId) {
                const clubDocSnap = await getDoc(doc(db, 'clubs', profile.clubId));
                if (clubDocSnap.exists()) {
                    currentClub = { id: clubDocSnap.id, ...clubDocSnap.data() } as Club;
                }
            }

            if (!currentClub) {
                const clubsRef = collection(db, 'clubs');
                const q = query(clubsRef, where('clubAdminEmail', '==', user.email || ''));
                const clubSnap = await getDocs(q);
                if (!clubSnap.empty) {
                    currentClub = { id: clubSnap.docs[0].id, ...clubSnap.docs[0].data() } as Club;
                }
            }

            if (!currentClub) {
                if (profile?.homeCollegeId) {
                    const qAdmin = query(collection(db, 'users'), where('role', '==', 'college_admin'), where('homeCollegeId', '==', profile.homeCollegeId));
                    const adminSnap = await getDocs(qAdmin);
                    if (!adminSnap.empty) {
                        setCollegeAdminUser(adminSnap.docs[0].data());
                    }
                }
                setLoadingMessage('You are not assigned to any club yet. Please contact your College Admin.');
                setLoading(false);
                return;
            }

            setClub(currentClub);
            if (currentClub.createdBy) {
                const adminDoc = await getDoc(doc(db, 'users', currentClub.createdBy));
                if (adminDoc.exists()) {
                    setCollegeAdminUser(adminDoc.data());
                }
            } else {
                const qAdmin = query(collection(db, 'users'), where('role', '==', 'college_admin'), where('homeCollegeId', '==', currentClub.collegeId === 'Global_College' ? 'CMRIT' : currentClub.collegeId));
                const adminSnap = await getDocs(qAdmin);
                if (!adminSnap.empty) {
                    setCollegeAdminUser(adminSnap.docs[0].data());
                }
            }

            const isApproved = userRole === 'club_member' 
                ? true 
                : (currentClub.approvalStatus === 'ACTIVE' && (currentClub.adminIds || []).includes(user.uid));
            setIsPendingApproval(!isApproved);

            if (isApproved) {
                const evRef = collection(db, 'events');
                const evQ = query(evRef, where('clubId', '==', currentClub.id));
                const evSnap = await getDocs(evQ);
                const evList = evSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Event[];
                evList.sort((a, b) => b.startTime - a.startTime);
                setEvents(evList);
            }

            setLoading(false);
        };

        fetchData().catch((error) => {
            console.error(error);
            setLoading(false);
        });
    }, [user]);

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                {/* Greeting & Club Info */}
                <div style={{ marginBottom: '40px' }}>
                    <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px' }}>Club Admin Dashboard</h1>
                    {club ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {club.logoURL && <img src={club.logoURL} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />}
                            <div>
                                <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: isPendingApproval ? 'rgba(245,158,11,0.14)' : 'rgba(16,185,129,0.14)', color: isPendingApproval ? '#f59e0b' : '#10b981', marginBottom: '8px' }}>
                                    {isPendingApproval ? 'Pending approval' : 'Approved'}
                                </div>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{club.name}</h2>
                                <p style={{ opacity: 0.6 }}>{club.collegeId === 'Global_College' ? 'CMRIT' : club.collegeId}</p>
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '26px', background: 'linear-gradient(135deg, rgba(59,130,246,0.16), rgba(17,24,39,0.94))', color: 'var(--fg)', borderRadius: '20px', border: '1px solid rgba(var(--fg-rgb),0.08)', boxShadow: '0 24px 60px rgba(0,0,0,0.22)' }}>
                            <div style={{ fontSize: '0.78rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 800, marginBottom: '10px' }}>Club access pending</div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '10px' }}>Your club is almost ready</h2>
                            <p style={{ opacity: 0.82, lineHeight: 1.7, marginBottom: '24px' }}>
                                Your profile will be verified by the college admin and then your club admin access gets approved. 
                                Below are the details of the College Admin for your institution.
                            </p>
                            
                            <div style={{ background: 'rgba(var(--fg-rgb),0.05)', borderRadius: '20px', padding: '24px', border: '1px solid rgba(var(--fg-rgb),0.1)', marginBottom: '18px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>College Admin</div>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{collegeAdminUser?.displayName || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>College</div>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{collegeAdminUser?.homeCollegeId === 'Global_College' ? 'CMRIT' : (collegeAdminUser?.homeCollegeId || 'CMRIT')}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>Email</div>
                                        <div style={{ fontWeight: 700 }}>{collegeAdminUser?.email || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>Contact</div>
                                        <div style={{ fontWeight: 700 }}>{collegeAdminUser?.phone || 'Not provided'}</div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ color: '#fca5a5', fontWeight: 600 }}>{loadingMessage}</div>
                        </div>
                    )}
                </div>

                {club && isPendingApproval && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(14px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: '24px' }}>
                        <div style={{ width: '100%', maxWidth: '760px', borderRadius: '28px', overflow: 'hidden', border: '1px solid rgba(var(--fg-rgb),0.12)', background: 'linear-gradient(135deg, rgba(59,130,246,0.24), rgba(17,24,39,0.98))', boxShadow: '0 30px 80px rgba(0,0,0,0.45)' }}>
                            <div style={{ padding: '34px' }}>
                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#93c5fd', marginBottom: '10px', fontWeight: 700 }}>Final approval required</div>
                                <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px', color: 'var(--fg)' }}>Awaiting College Admin Approval</h2>
                                <p style={{ opacity: 0.82, lineHeight: 1.75, maxWidth: '600px', marginBottom: '24px', color: 'var(--fg)' }}>
                                    Your profile will be verified by the college admin and then your club admin access gets approved. 
                                    Below are the details of the College Admin who created this club.
                                </p>
                                
                                {collegeAdminUser && (
                                    <div style={{ background: 'rgba(var(--fg-rgb),0.05)', borderRadius: '20px', padding: '24px', border: '1px solid rgba(var(--fg-rgb),0.1)', marginBottom: '24px', color: 'var(--fg)' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>College Admin</div>
                                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{collegeAdminUser.displayName || 'N/A'}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>College</div>
                                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{club.collegeId === 'Global_College' ? 'CMRIT' : club.collegeId}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>Email</div>
                                                <div style={{ fontWeight: 700 }}>{collegeAdminUser.email || 'N/A'}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.55, marginBottom: '4px' }}>Contact</div>
                                                <div style={{ fontWeight: 700 }}>{collegeAdminUser.phone || 'Not provided'}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', color: 'var(--fg)' }}>
                                    <div style={{ padding: '14px 18px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.07)', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
                                        <div style={{ fontSize: '0.72rem', opacity: 0.6, marginBottom: '4px' }}>Club</div>
                                        <div style={{ fontWeight: 700 }}>{club.name}</div>
                                    </div>
                                    <div style={{ padding: '14px 18px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.07)', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
                                        <div style={{ fontSize: '0.72rem', opacity: 0.6, marginBottom: '4px' }}>Created At</div>
                                        <div style={{ fontWeight: 700 }}>{club.createdAt ? new Date(club.createdAt).toLocaleString() : 'N/A'}</div>
                                    </div>
                                    <div style={{ padding: '14px 18px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.07)', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
                                        <div style={{ fontSize: '0.72rem', opacity: 0.6, marginBottom: '4px' }}>Status</div>
                                        <div style={{ fontWeight: 700, color: '#f59e0b' }}>{club.approvalStatus || 'PENDING'}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {club && !isPendingApproval && (
                    <>
                        {/* Stats Row */}
                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '48px' }}>
                            <div style={{ padding: '32px 24px', background: 'linear-gradient(145deg, rgba(var(--fg-rgb),0.05), rgba(var(--fg-rgb),0.01))', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.08)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--fg-muted)', fontWeight: '800', letterSpacing: '1px' }}>Events Hosted</div>
                                <div style={{ fontSize: '3.5rem', fontWeight: '900', color: 'var(--fg)', marginTop: '12px', textShadow: '0 4px 12px rgba(var(--fg-rgb),0.1)' }}>{events.length}</div>
                            </div>
                            <div style={{ padding: '32px 24px', background: 'linear-gradient(145deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))', borderRadius: '24px', border: '1px solid rgba(59,130,246,0.2)', boxShadow: '0 10px 30px rgba(59,130,246,0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#93c5fd', fontWeight: '800', letterSpacing: '1px' }}>Active Registrations</div>
                                <div style={{ fontSize: '3.5rem', fontWeight: '900', color: '#60a5fa', marginTop: '12px', textShadow: '0 4px 12px rgba(59,130,246,0.3)' }}>
                                    {events.filter(e => e.eventStatus !== 'COMPLETED').reduce((acc, e) => acc + (e.registrationCount || 0), 0)}
                                </div>
                            </div>

                            {userRole !== 'club_member' && (
                                <Link href="/events/create" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'var(--fg)', borderRadius: '24px', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 10px 30px rgba(59,130,246,0.3)', transition: 'all 0.3s', padding: '32px 24px', textDecoration: 'none' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 15px 40px rgba(59,130,246,0.4)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(59,130,246,0.3)'; }}>
                                    <span style={{ fontSize: '2.5rem', marginBottom: '8px' }}>✨</span>
                                    <span>Host New Event</span>
                                </Link>
                            )}
                        </div>

                        {/* Recent Events Header & Toggle */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Managed Events</h3>
                            
                            {/* Toggle Slider */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px 16px', borderRadius: '20px', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: !showEnded ? 'bold' : 'normal', opacity: !showEnded ? 1 : 0.5, color: !showEnded ? '#60a5fa' : 'var(--fg)', transition: 'all 0.2s' }}>Active</span>
                                
                                <button 
                                    onClick={() => setShowEnded(!showEnded)}
                                    style={{ 
                                        width: '52px', height: '28px', borderRadius: '14px', 
                                        background: showEnded ? 'var(--fg-muted)' : '#3b82f6', 
                                        border: 'none', cursor: 'pointer', position: 'relative',
                                        transition: 'background 0.3s'
                                    }}
                                    title={`Switch to ${showEnded ? 'Active' : 'Ended'} events`}
                                >
                                    <div style={{
                                        width: '20px', height: '20px', borderRadius: '50%', background: 'var(--fg)',
                                        position: 'absolute', top: '4px', left: showEnded ? '28px' : '4px',
                                        transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        boxShadow: '0 2px 5px var(--input-bg)'
                                    }} />
                                </button>

                                <span style={{ fontSize: '0.9rem', fontWeight: showEnded ? 'bold' : 'normal', opacity: showEnded ? 1 : 0.5, color: showEnded ? 'var(--fg-muted)' : 'var(--fg)', transition: 'all 0.2s' }}>Ended</span>
                            </div>
                        </div>

                        {(() => {
                            const displayedEvents = events.filter(e => showEnded ? e.eventStatus === 'COMPLETED' : e.eventStatus !== 'COMPLETED');
                            return displayedEvents.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px', opacity: 0.5, border: '2px dashed var(--border)', borderRadius: '20px' }}>
                                    {showEnded ? 'No completed events yet.' : 'No active events found. Start by creating one!'}
                                </div>
                            ) : (
                                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '32px' }}>
                                    {displayedEvents.map((event) => {
                                        const imageSrc = event.posterURL || getRandomImage(event.id);

                                        return (
                                            <div key={event.id} style={{
                                            background: 'linear-gradient(180deg, rgba(var(--fg-rgb),0.03), rgba(var(--fg-rgb),0.01))',
                                            border: '1px solid rgba(var(--fg-rgb),0.08)',
                                            borderRadius: '24px',
                                            overflow: 'hidden',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                                        }} onClick={() => router.push(`/events/${event.id}`)}
                                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.4)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)'; e.currentTarget.style.borderColor = 'rgba(var(--fg-rgb),0.08)'; }}>

                                            <div style={{ height: '180px', position: 'relative' }}>
                                                <img
                                                    src={imageSrc}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    referrerPolicy="no-referrer"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = SAMPLE_IMAGES[0];
                                                    }}
                                                />
                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(9,9,11,1) 0%, rgba(9,9,11,0.2) 60%, transparent)' }}></div>
                                                <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px', color: 'var(--fg)' }}>
                                                    <h4 style={{ fontSize: '1.4rem', fontWeight: '900', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>{event.title}</h4>
                                                </div>
                                                {(event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED') && (
                                                    <div style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(239, 68, 68, 0.95)', color: 'var(--fg)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '900', border: '1px solid rgba(var(--fg-rgb),0.2)', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)' }}>
                                                        {event.eventStatus}
                                                    </div>
                                                )}
                                                {event.eventStatus === 'DRAFT' && (
                                                    <div style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(245, 158, 11, 0.95)', color: 'var(--fg)', padding: '6px 12px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '900', border: '1px solid rgba(var(--fg-rgb),0.2)', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)' }}>
                                                        DRAFT
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', fontSize: '0.95rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: 'bold', background: 'rgba(59,130,246,0.1)', padding: '6px 12px', borderRadius: '12px' }}>
                                                        <span>🎟️</span>
                                                        <span>{event.registrationCount || 0} Registered</span>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', marginBottom: '24px' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                        <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Starts</span>
                                                        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{new Date(event.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                        <span style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                        <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Ends</span>
                                                        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{new Date(event.endTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                        <span style={{ opacity: 0.7 }}>{new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                </div>

                                                <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
                                                    <div style={{ flex: 1, background: 'rgba(var(--fg-rgb),0.05)', fontSize: '0.95rem', color: 'var(--fg)', border: '1px solid rgba(var(--fg-rgb),0.1)', padding: '12px', borderRadius: '14px', textAlign: 'center', fontWeight: 'bold', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'}>
                                                        Manage Event
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                        })()}
                    </>
                )}
            </main>
        </div>
    );
}
