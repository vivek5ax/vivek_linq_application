'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Club, Event } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function HomeClubAdminOverview({ userRole = 'club_admin' }: { userRole?: string }) {
    const { user } = useAuth();
    const router = useRouter();
    const [club, setClub] = useState<Club | null>(null);
    const [activeEvents, setActiveEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                // Fetch the club for this admin
                const profileSnap = await getDoc(doc(db, 'users', user.uid));
                const profile = profileSnap.exists() ? profileSnap.data() : null;

                let currentClub: Club | null = null;
                if (profile?.clubId) {
                    const clubSnap = await getDoc(doc(db, 'clubs', profile.clubId));
                    if (clubSnap.exists()) {
                        currentClub = { id: clubSnap.id, ...clubSnap.data() } as Club;
                    }
                }

                if (!currentClub) {
                    const q = query(collection(db, 'clubs'), where('adminIds', 'array-contains', user.uid));
                    const snap = await getDocs(q);
                    if (!snap.empty) {
                        currentClub = { id: snap.docs[0].id, ...snap.docs[0].data() } as Club;
                    }
                }

                setClub(currentClub);

                if (currentClub && currentClub.approvalStatus === 'ACTIVE') {
                    const eventsRef = collection(db, 'events');
                    const eventsQ = query(eventsRef, where('clubId', '==', currentClub.id));
                    const eventsSnap = await getDocs(eventsQ);
                    const events = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];

                    const now = Date.now();
                    const liveEvents = events.filter(e => e.endTime > now && (e.eventStatus === 'UPCOMING' || e.eventStatus === 'ONGOING' || e.eventStatus === 'DRAFT'));
                    liveEvents.sort((a, b) => a.startTime - b.startTime);
                    
                    setActiveEvents(liveEvents);
                }
            } catch (e) {
                console.error("Error fetching club admin overview", e);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                
                <div style={{ marginBottom: '40px' }}>
                    <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px' }}>Welcome Home, {userRole === 'club_member' ? 'Club Member' : 'Club Admin'}</h1>
                    <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>Here is the snapshot of your club's active engagements.</p>
                </div>

                {!club ? (
                    <div className="mobile-padding" style={{ padding: '40px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px dashed var(--border)', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⚠️</div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px' }}>No Club Assigned</h3>
                        <p style={{ opacity: 0.7 }}>You are not currently assigned as an active admin for any club.</p>
                    </div>
                ) : club.approvalStatus === 'PENDING' ? (
                    <div className="mobile-padding" style={{ padding: '40px', background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(0,0,0,0))', borderRadius: '20px', border: '1px solid rgba(245,158,11,0.2)', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px', color: '#f59e0b' }}>Awaiting Approval</h3>
                        <p style={{ opacity: 0.7, maxWidth: '500px', margin: '0 auto' }}>Your club ({club.name}) is currently pending approval from the College Admin. Once approved, you will be able to host events here.</p>
                    </div>
                ) : (
                    <section>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>🎯</span> Active Events ({activeEvents.length})
                            </h2>
                            {userRole !== 'club_member' && (
                                <Link href="/events/create" style={{ padding: '10px 20px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                    + Create New Event
                                </Link>
                            )}
                        </div>

                        {activeEvents.length === 0 ? (
                            <div className="mobile-padding" style={{ padding: '40px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', textAlign: 'center', opacity: 0.7 }}>
                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎭</div>
                                <p style={{ fontSize: '1.1rem' }}>You are not conducting any active events right now.</p>
                                <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>Host an event to engage your audience!</p>
                            </div>
                        ) : (
                            <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                                {activeEvents.map(event => (
                                    <div key={event.id} onClick={() => router.push(`/events/${event.id}`)} style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                            <div style={{ 
                                                padding: '4px 10px', 
                                                background: event.eventStatus === 'ONGOING' ? 'rgba(16,185,129,0.1)' : event.eventStatus === 'DRAFT' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)', 
                                                color: event.eventStatus === 'ONGOING' ? '#10b981' : event.eventStatus === 'DRAFT' ? '#f59e0b' : '#3b82f6', 
                                                borderRadius: '8px', 
                                                fontSize: '0.75rem', 
                                                fontWeight: 'bold' 
                                            }}>
                                                {event.eventStatus === 'ONGOING' ? 'LIVE NOW' : event.eventStatus === 'DRAFT' ? 'DRAFT / PENDING' : 'UPCOMING'}
                                            </div>
                                        </div>
                                        <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '12px', lineHeight: '1.3' }}>{event.title}</h3>
                                        
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.75rem', marginBottom: '16px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.65rem', textTransform: 'uppercase' }}>Starts</span>
                                                <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{new Date(event.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                <span style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.65rem', textTransform: 'uppercase' }}>Ends</span>
                                                <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{new Date(event.endTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                <span style={{ opacity: 0.7 }}>{new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', opacity: 0.7, marginBottom: '20px' }}>
                                            <span>📍</span>
                                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{event.venue}</span>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                            <div>
                                                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.5, marginBottom: '4px' }}>Registrations</div>
                                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--fg)' }}>{event.registrationCount || 0}</div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.5, marginBottom: '4px' }}>Scope</div>
                                                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--fg)' }}>{event.scope === 'GLOBAL' ? 'Global' : 'College'}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}
