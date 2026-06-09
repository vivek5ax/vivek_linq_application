'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Club, Event } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { use } from 'react';

export default function CollegeAdminClubDetails({ params }: { params: Promise<{ clubId: string }> }) {
    const { clubId } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const [club, setClub] = useState<Club | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEnded, setShowEnded] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const clubDoc = await getDoc(doc(db, 'clubs', clubId));
                if (clubDoc.exists()) {
                    setClub({ id: clubDoc.id, ...clubDoc.data() } as Club);
                } else {
                    router.push('/home');
                    return;
                }

                const eventsRef = collection(db, 'events');
                const eventsQuery = query(eventsRef, where('clubId', '==', clubId));
                const eventsSnap = await getDocs(eventsQuery);
                const eventsList = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];
                
                // Sort by most recent
                eventsList.sort((a, b) => b.startTime - a.startTime);
                setEvents(eventsList);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, clubId, router]);

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (!club) return null;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                
                {/* Back button */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '40px', background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid var(--border)' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#222', overflow: 'hidden' }}>
                        {club.logoURL ? <img src={club.logoURL} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🏫</div>}
                    </div>
                    <div>
                        <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>{club.name}</h1>
                        <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>{club.description || 'No description provided.'}</p>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>Club Events</h2>
                    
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
                        <div className="mobile-padding" style={{ padding: '40px', textAlign: 'center', border: '2px dashed var(--border)', borderRadius: '20px', opacity: 0.6 }}>
                            {showEnded ? 'No completed events yet.' : 'This club has no active events right now.'}
                        </div>
                    ) : (
                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {displayedEvents.map(event => (
                            <Link key={event.id} href={`/dashboard/college-admin/events/${event.id}`} style={{ display: 'block', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', overflow: 'hidden', transition: 'transform 0.2s', cursor: 'pointer' }}>
                                <div style={{ padding: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                                        <div style={{ fontSize: '0.75rem', padding: '4px 12px', borderRadius: '8px', background: 'rgba(var(--fg-rgb),0.1)', fontWeight: 'bold', letterSpacing: '1px' }}>
                                            {event.eventStatus}
                                        </div>
                                    </div>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '16px' }}>{event.title}</h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', marginBottom: '20px' }}>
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
                                    
                                    <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase' }}>Registered</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{event.registrationCount || 0}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase' }}>Attended</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>{event.attendeeCount || 0}</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ padding: '16px 24px', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', fontWeight: 'bold', textAlign: 'center', borderTop: '1px solid rgba(59,130,246,0.2)' }}>
                                    View Analytics →
                                </div>
                            </Link>
                            ))}
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}
