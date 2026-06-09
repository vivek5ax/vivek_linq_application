'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Club } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function InterCollegeDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [clubs, setClubs] = useState<Record<string, Club>>({});
    const [loading, setLoading] = useState(true);
    const [showEnded, setShowEnded] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                // Get College Admin's own college
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                const collegeId = userDoc.data()?.homeCollegeId || 'Unknown';

                // Fetch Global Events
                const eventsRef = collection(db, 'events');
                const eventsQuery = query(eventsRef, where('scope', '==', 'GLOBAL'));
                const eventsSnap = await getDocs(eventsQuery);
                const globalEvents = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];
                
                // Filter out own college events
                const interCollegeEvents = globalEvents.filter(e => e.collegeId !== collegeId);
                
                // Sort by most recent
                interCollegeEvents.sort((a, b) => b.startTime - a.startTime);
                setEvents(interCollegeEvents);

                // Fetch club metadata for these events
                const clubIds = [...new Set(interCollegeEvents.map(e => e.clubId))];
                const clubsMap: Record<string, Club> = {};
                for (const cId of clubIds) {
                    const cDoc = await getDoc(doc(db, 'clubs', cId));
                    if (cDoc.exists()) {
                        clubsMap[cId] = { id: cDoc.id, ...cDoc.data() } as Club;
                    }
                }
                setClubs(clubsMap);

            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                
                <div className="inter-college-toolbar" style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '8px', background: 'linear-gradient(to right, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Inter-College Ecosystem
                        </h1>
                        <p style={{ opacity: 0.6, fontSize: '1.1rem' }}>Discover global events hosted by clubs from other institutions.</p>
                    </div>

                    {/* Toggle Slider */}
                    <div className="inter-college-toggle" style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px 16px', borderRadius: '20px', border: '1px solid rgba(var(--fg-rgb),0.08)' }}>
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
                    
                    if (displayedEvents.length === 0) {
                        return (
                            <div style={{ padding: '60px', textAlign: 'center', border: '2px dashed var(--border)', borderRadius: '24px', opacity: 0.6 }}>
                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🌍</div>
                                <h3 style={{ fontSize: '1.2rem' }}>{showEnded ? 'No completed inter-college events available.' : 'No active inter-college events available right now.'}</h3>
                            </div>
                        );
                    }

                    return (
                        <div className="inter-college-grid mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '32px' }}>
                            {displayedEvents.map(event => {
                            const club = clubs[event.clubId];
                            const clubName = club?.name || 'Unknown Club';
                            const collegeName = club?.collegeId === 'Global_College' ? 'CMRIT' : (club?.collegeId || 'Unknown College');

                            return (
                                <Link key={event.id} href={`/inter-college/${event.id}`} style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px', overflow: 'hidden', transition: 'transform 0.2s', cursor: 'pointer' }}>
                                    <div style={{ height: '160px', backgroundColor: '#222', position: 'relative' }}>
                                        {event.posterURL ? (
                                            <img src={event.posterURL} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🌟</div>
                                        )}
                                        <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.8)', padding: '6px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid rgba(var(--fg-rgb),0.2)' }}>
                                            GLOBAL
                                        </div>
                                    </div>
                                    
                                    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.8rem', fontWeight: 'bold', color: '#c084fc', textTransform: 'uppercase' }}>
                                            <span>{collegeName}</span>
                                        </div>
                                        
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>{event.title}</h3>
                                        <p style={{ fontSize: '0.9rem', opacity: 0.6, marginBottom: '16px' }}>by {clubName}</p>
                                        
                                        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px', borderRadius: '8px' }}>
                                                    <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Starts</span>
                                                    <span style={{ fontWeight: '500' }}>{new Date(event.startTime).toLocaleDateString()}</span>
                                                    <span style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '8px', borderRadius: '8px' }}>
                                                    <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Ends</span>
                                                    <span style={{ fontWeight: '500' }}>{new Date(event.endTime).toLocaleDateString()}</span>
                                                    <span style={{ opacity: 0.7 }}>{new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#3b82f6', alignSelf: 'flex-end' }}>View Details →</div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                    );
                })()}
            </div>
        </div>
    );
}
