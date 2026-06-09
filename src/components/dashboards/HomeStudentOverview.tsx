'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function HomeStudentOverview() {
    const { user } = useAuth();
    const router = useRouter();
    const [liveEvents, setLiveEvents] = useState<Event[]>([]);
    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                // Fetch the user's registrations
                const userRegsRef = collection(db, `users/${user.uid}/registrations`);
                const userRegsSnap = await getDocs(userRegsRef);
                const registeredEventIds = userRegsSnap.docs.map(d => d.id);

                if (registeredEventIds.length === 0) {
                    setLoading(false);
                    return;
                }

                // Chunking to handle max 10 array-contains constraints, but typically users don't have >10 active live events
                // For safety, we'll fetch all active events and filter in memory since we are building a quick overview
                
                const eventsRef = collection(db, 'events');
                // We only care about events that are not ended
                const eventsSnap = await getDocs(eventsRef);
                const allEvents = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];

                const registeredEvents = allEvents.filter(e => registeredEventIds.includes(e.id));
                const now = Date.now();

                // Live events: Currently happening
                const live = registeredEvents.filter(e => e.startTime <= now && e.endTime > now && e.eventStatus !== 'CANCELLED' && e.eventStatus !== 'COMPLETED');
                // Upcoming events: Happening in the future
                const upcoming = registeredEvents.filter(e => e.startTime > now && e.eventStatus !== 'CANCELLED' && e.eventStatus !== 'COMPLETED');

                upcoming.sort((a, b) => a.startTime - b.startTime);

                setLiveEvents(live);
                setUpcomingEvents(upcoming);

            } catch (e) {
                console.error("Error fetching student overview", e);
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
                    <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px' }}>Welcome Back, {user?.displayName || 'Student'}</h1>
                    <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>Here is your immediate event schedule.</p>
                </div>

                {/* Live Events Section */}
                {liveEvents.length > 0 && (
                    <section style={{ marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                            <span style={{ animation: 'pulse 2s infinite' }}>🔴</span> Live Now
                        </h2>
                        <style>{`@keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }`}</style>

                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                            {liveEvents.map(event => (
                                <div key={event.id} onClick={() => router.push(`/tickets/${event.id}`)} style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(17,24,39,1))', borderRadius: '20px', border: '1px solid rgba(16,185,129,0.3)', cursor: 'pointer', transition: 'transform 0.2s', position: 'relative', overflow: 'hidden' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: '#10b981' }}></div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#10b981', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Happening Now</div>
                                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '12px' }}>{event.title}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', opacity: 0.8, marginBottom: '20px' }}>
                                        <span>📍</span>
                                        <span>{event.venue}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: '#10b981', color: '#000', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                        🎟️ View Ticket / QR Code
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Upcoming Events Section */}
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>📅</span> Upcoming Enrollments
                        </h2>
                        <Link href="/dashboard" style={{ fontSize: '0.9rem', color: '#3b82f6', fontWeight: 'bold' }}>
                            Explore More Events &rarr;
                        </Link>
                    </div>

                    {upcomingEvents.length === 0 && liveEvents.length === 0 ? (
                        <div style={{ padding: '60px', background: 'var(--bg-card)', borderRadius: '24px', border: '1px dashed var(--border)', textAlign: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎟️</div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px' }}>No Upcoming Events</h3>
                            <p style={{ opacity: 0.7, marginBottom: '24px' }}>You aren't registered for any future events right now.</p>
                            <Link href="/dashboard" style={{ padding: '12px 24px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '12px', fontWeight: 'bold', display: 'inline-block' }}>
                                Discover Events
                            </Link>
                        </div>
                    ) : upcomingEvents.length === 0 ? (
                        <div style={{ padding: '30px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', opacity: 0.6, textAlign: 'center' }}>
                            No other upcoming events.
                        </div>
                    ) : (
                        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                            {upcomingEvents.map(event => (
                                <div key={event.id} onClick={() => router.push(`/tickets/${event.id}`)} style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.03)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '16px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{event.title}</h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', marginBottom: '16px' }}>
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

                                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', fontSize: '0.85rem', opacity: 0.7 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            <span>📍</span>
                                            <span>{event.venue}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                
            </main>
        </div>
    );
}
