'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Club, Event } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function HomeCollegeAdminOverview() {
    const { user } = useAuth();
    const router = useRouter();
    const [pendingClubs, setPendingClubs] = useState<Club[]>([]);
    const [activeClubsWithEvents, setActiveClubsWithEvents] = useState<{ club: Club; activeEvents: Event[] }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                // Fetch clubs created by this college admin
                const clubsRef = collection(db, 'clubs');
                const q = query(clubsRef, where('createdBy', '==', user.uid));
                const clubsSnap = await getDocs(q);
                const allClubs = clubsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Club[];

                const pending = allClubs.filter(c => c.approvalStatus === 'PENDING');
                setPendingClubs(pending);

                const activeClubs = allClubs.filter(c => c.approvalStatus === 'ACTIVE');
                
                const clubsWithEvents: { club: Club; activeEvents: Event[] }[] = [];
                
                // For each active club, fetch their active/upcoming events
                for (const club of activeClubs) {
                    const eventsRef = collection(db, 'events');
                    const eventsQ = query(eventsRef, where('clubId', '==', club.id));
                    const eventsSnap = await getDocs(eventsQ);
                    const events = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];
                    
                    const now = Date.now();
                    const activeEvents = events.filter(e => e.endTime > now && (e.eventStatus === 'UPCOMING' || e.eventStatus === 'ONGOING' || e.eventStatus === 'DRAFT'));
                    
                    clubsWithEvents.push({ club, activeEvents });
                }
                
                setActiveClubsWithEvents(clubsWithEvents);
            } catch (e) {
                console.error("Error fetching overview data", e);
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
                    <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px' }}>Welcome Home, College Admin</h1>
                    <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>Here is the active metadata across your institution.</p>
                </div>

                {/* Alerts Section */}
                <section style={{ marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>🔔</span> Action Required
                    </h2>
                    
                    {pendingClubs.length > 0 ? (
                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                            {pendingClubs.map(club => (
                                <div key={club.id} style={{ padding: '24px', background: 'rgba(245,158,11,0.05)', borderRadius: '20px', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#f59e0b', textTransform: 'uppercase', padding: '4px 10px', background: 'rgba(245,158,11,0.1)', borderRadius: '12px' }}>
                                            Pending Approval
                                        </div>
                                        <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>{new Date(club.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '8px' }}>{club.name}</h3>
                                    <p style={{ opacity: 0.7, fontSize: '0.9rem', marginBottom: '20px' }}>Admin Email: {club.clubAdminEmail}</p>
                                    
                                    <Link href={`/dashboard/college-admin/approvals/${club.id}`} style={{ marginTop: 'auto', padding: '12px', background: '#f59e0b', color: '#000', borderRadius: '12px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.95rem' }}>
                                        Review Application
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '30px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', textAlign: 'center', opacity: 0.7 }}>
                            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>✅</div>
                            <p>No club admins are currently waiting for approval. You're all caught up!</p>
                        </div>
                    )}
                </section>

                {/* Active Clubs Section */}
                <section>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>📊</span> Active Club Activities
                    </h2>
                    
                    {activeClubsWithEvents.length === 0 ? (
                        <div style={{ padding: '30px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', textAlign: 'center', opacity: 0.7 }}>
                            <p>No active clubs found. Add a club from your dashboard.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            {activeClubsWithEvents.map(({ club, activeEvents }) => (
                                <div key={club.id} style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            {club.logoURL ? (
                                                <img src={club.logoURL} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🏢</div>
                                            )}
                                            <div>
                                                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>{club.name}</h3>
                                                <div style={{ fontSize: '0.85rem', opacity: 0.6 }}>{activeEvents.length > 0 ? <span style={{ color: '#10b981', fontWeight: 'bold' }}>Conducting {activeEvents.length} active events</span> : 'No active events currently'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {activeEvents.length > 0 && (
                                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                            {activeEvents.map(event => (
                                                <div key={event.id} onClick={() => router.push(`/dashboard/college-admin/clubs/${club.id}`)} style={{ padding: '16px', background: 'rgba(var(--fg-rgb),0.03)', borderRadius: '16px', border: '1px solid rgba(var(--fg-rgb),0.05)', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.06)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.03)'}>
                                                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#3b82f6', marginBottom: '6px' }}>{event.eventStatus}</div>
                                                    <h4 style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '1.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{event.title}</h4>
                                                    <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '16px', fontSize: '0.85rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: 'bold', background: 'rgba(59,130,246,0.1)', padding: '4px 10px', borderRadius: '10px' }}>
                                                            <span>🎟️</span>
                                                            <span>{event.registrationCount || 0} Registrations</span>
                                                        </div>
                                                    </div>

                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.75rem' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px', borderRadius: '8px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                            <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.65rem', textTransform: 'uppercase' }}>Starts</span>
                                                            <span style={{ fontWeight: '600' }}>{new Date(event.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                            <span style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px', borderRadius: '8px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                                            <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.65rem', textTransform: 'uppercase' }}>Ends</span>
                                                            <span style={{ fontWeight: '600' }}>{new Date(event.endTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                            <span style={{ opacity: 0.7 }}>{new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                
            </main>
        </div>
    );
}
