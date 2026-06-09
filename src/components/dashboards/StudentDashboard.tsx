'use client';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, getDocs, doc, setDoc, updateDoc, increment, getDoc, arrayUnion } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Club } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useModal } from '@/components/ui/ModalProvider';

const SAMPLE_IMAGES = [
    "https://img.freepik.com/free-vector/cloud-services-isometric-composition-with-small-figures-people-with-computer-screens_1284-30497.jpg?t=st=1767964951~exp=1767968551~hmac=a838f4281bc60e4ece2d61e9552f22de1637384ea5eb3c2d0cd1886d369671af",
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80"
];

const getRandomImage = (id: string) => {
    const sum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return SAMPLE_IMAGES[sum % SAMPLE_IMAGES.length];
};

export function StudentDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();
    const [events, setEvents] = useState<Event[]>([]);
    const [clubs, setClubs] = useState<Record<string, Club>>({});
    const [filter, setFilter] = useState<'ALL' | 'COLLEGE' | 'GLOBAL' | 'ENDED'>('ALL');
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState<string | null>(null);
    const [userHomeCollegeId, setUserHomeCollegeId] = useState<string | null>(null);

    const [myRegistrations, setMyRegistrations] = useState<Set<string>>(new Set());
    const [myCertificates, setMyCertificates] = useState<Map<string, any>>(new Map()); // eventId -> certData

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            const eventsRef = collection(db, 'events');
            const snap = await getDocs(eventsRef);
            let fetchedEvents = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Event[];

            // Fetch User Profile for Home College ID
            const profileSnap = await getDoc(doc(db, 'users', user.uid));
            if (profileSnap.exists()) {
                setUserHomeCollegeId(profileSnap.data().homeCollegeId || null);
            }

            const now = Date.now();
            // Sort: Upcoming (Soonest first) then Ended (Newest first)
            fetchedEvents.sort((a, b) => {
                const aEnded = a.endTime < now;
                const bEnded = b.endTime < now;
                if (aEnded !== bEnded) return aEnded ? 1 : -1;
                return aEnded ? b.startTime - a.startTime : a.startTime - b.startTime;
            });
            setEvents(fetchedEvents);

            // Fetch Clubs for metadata
            try {
                const clubsRef = collection(db, 'clubs');
                const clubsSnap = await getDocs(clubsRef);
                const clubsMap: Record<string, Club> = {};
                clubsSnap.forEach(doc => {
                    clubsMap[doc.id] = { id: doc.id, ...doc.data() } as Club;
                });
                setClubs(clubsMap);
            } catch (e) {
                console.warn("Could not fetch clubs metadata", e);
            }

            // Fetch registrations
            const userRegsRef = collection(db, `users/${user.uid}/registrations`);
            const userRegsSnap = await getDocs(userRegsRef);
            const regSet = new Set(userRegsSnap.docs.map(d => d.id));
            setMyRegistrations(regSet);

            // Fetch user certificates
            const certsRef = collection(db, `users/${user.uid}/certificates`);
            const certsSnap = await getDocs(certsRef);
            const certMap = new Map();
            certsSnap.docs.forEach(doc => {
                const data = doc.data();
                certMap.set(data.eventId, { id: doc.id, ...data });
            });
            setMyCertificates(certMap);

            setLoading(false);
        };
        fetchData();
    }, [user]);

    const handleRegister = async (event: Event) => {
        if (!user || registering) return;
        setRegistering(event.id);

        try {
            // Fetch user profile to get college ID and display name fallback
            const userProfileSnap = await getDoc(doc(db, 'users', user.uid));
            const userData = userProfileSnap.data();
            const userCollegeId = (userProfileSnap.exists() && userData) ? userData.homeCollegeId : 'Unknown';
            const userName = userData?.displayName || user.displayName || 'Student';

            const eventRegRef = doc(db, `events/${event.id}/registrations/${user.uid}`);
            await setDoc(eventRegRef, {
                userId: user.uid,
                userName: userName,
                userEmail: user.email,
                userCollegeId: userCollegeId || 'Unknown',
                registeredAt: Date.now(),
                attended: false
            });

            const userRegRef = doc(db, `users/${user.uid}/registrations/${event.id}`);
            await setDoc(userRegRef, { eventId: event.id, eventTitle: event.title, eventDate: event.startTime, registeredAt: Date.now() });

            // Add to user's registeredEvents array
            await updateDoc(doc(db, 'users', user.uid), {
                registeredEvents: arrayUnion({
                    id: event.id,
                    title: event.title,
                    posterURL: event.posterURL || '',
                    attended: false
                })
            });

            const eventRef = doc(db, 'events', event.id);
            await updateDoc(eventRef, { registrationCount: increment(1) });

            setMyRegistrations(prev => new Set(prev).add(event.id));
        } catch (e) {
            console.error("Registration failed", e);
            showAlert({ title: "Error", message: "Failed to register for the event. Please try again.", type: "error" });
        } finally {
            setRegistering(null);
        }
    };


    const filteredEvents = events.filter(e => {
        const now = Date.now();
        const isEnded = (e.endTime && e.endTime < now) || e.eventStatus === 'COMPLETED' || e.eventStatus === 'CANCELLED';
        
        if (filter === 'ENDED') return isEnded;
        
        // Hide ended events in other filters
        if (isEnded) return false;

        if (filter === 'ALL') return true;
        if (filter === 'GLOBAL') return e.scope === 'GLOBAL';
        if (filter === 'COLLEGE') {
            const uCollege = (userHomeCollegeId || '').toLowerCase().trim();
            const eCollege = (e.collegeId || '').toLowerCase().trim();

            if ((uCollege === 'cmrit' && eCollege === 'global_college') ||
                (uCollege === 'global_college' && eCollege === 'cmrit')) {
                return true;
            }

            return uCollege && eCollege && uCollege === eCollege;
        }
        return true;
    });

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <div className="student-dashboard-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main className="mobile-padding student-dashboard-main" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>

                {/* Header */}
                <div className="student-dashboard-header" style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '60px', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="mobile-text-md" style={{ fontSize: '3rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '10px', background: 'linear-gradient(to right, #3b82f6, #9333ea)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Discover Events
                        </h1>
                        <p style={{ opacity: 0.6, fontSize: '1.1rem', maxWidth: '600px' }}>
                            Explore hackathons, workshops, and meetups happening in your campus and beyond.
                        </p>
                    </div>

                    {/* Filters */}
                    <div className="mobile-scroll-x student-filter-row" style={{ display: 'flex', gap: '8px', background: 'rgba(var(--fg-rgb),0.05)', padding: '6px', borderRadius: '16px', border: '1px solid rgba(var(--fg-rgb),0.1)' }}>
                        {[
                            { id: 'ALL', label: 'All Events' },
                            { id: 'GLOBAL', label: 'Global' },
                            { id: 'COLLEGE', label: 'My College' },
                            { id: 'ENDED', label: 'Ended Events' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setFilter(tab.id as any)}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    background: filter === tab.id ? '#3b82f6' : 'transparent',
                                    color: filter === tab.id ? 'var(--fg)' : 'rgba(var(--fg-rgb),0.6)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="mobile-grid-1 student-card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' }}>
                    {filteredEvents.map(event => {
                        const isRegistered = myRegistrations.has(event.id);
                        const isAttended = myCertificates.has(event.id);
                        const imageSrc = event.posterURL || getRandomImage(event.id);
                        const date = new Date(event.startTime);
                        const club = clubs[event.clubId];
                        const clubName = club ? club.name : 'Unknown Club';
                        const collegeName = club ? club.collegeId : 'College Event';

                        return (
                            <div key={event.id} 
                                className="student-event-card"
                                onClick={() => router.push(`/events/${event.id}`)}
                                style={{
                                background: 'var(--bg-card)',
                                border: '1px solid var(--border)',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                transition: 'transform 0.2s',
                                cursor: 'pointer'
                            }}>

                                {/* Image */}
                                <div style={{ height: '200px', position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-card)' }}>
                                    <img
                                        src={imageSrc}
                                        alt={event.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87';
                                        }}
                                    />
                                    <div style={{ position: 'absolute', top: '12px', right: '12px', padding: '4px 10px', borderRadius: '20px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid rgba(var(--fg-rgb),0.2)', textTransform: 'uppercase', color: 'var(--fg)' }}>
                                        {event.scope === 'GLOBAL' ? 'Global' : 'College'}
                                    </div>
                                    {(event.endTime < Date.now() || event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED') && (
                                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(239, 68, 68, 0.9)', color: 'var(--fg)', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', border: '1px solid rgba(var(--fg-rgb),0.2)', backdropFilter: 'blur(4px)' }}>
                                            EVENT ENDED
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>

                                    {/* Club & College Info */}
                                    <div className="student-card-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {clubName}
                                        </span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>
                                            {collegeName === 'Global_College' ? 'CMRIT' : collegeName}
                                        </span>
                                    </div>

                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '12px', lineHeight: '1.4' }}>
                                        {event.title}
                                    </h3>

                                    <div className="student-card-dates" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', marginBottom: '16px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                            <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Starts</span>
                                            <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{new Date(event.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                            <span style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: 'rgba(var(--fg-rgb),0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                            <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}>Ends</span>
                                            <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{new Date(event.endTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                            <span style={{ opacity: 0.7 }}>{new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>

                                    <div className="student-card-location" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', opacity: 0.7, marginBottom: '16px' }}>
                                        <span>📍</span>
                                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{event.venue}</span>
                                    </div>

                                    <p style={{ fontSize: '0.9rem', opacity: 0.6, lineHeight: '1.6', marginBottom: '24px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {event.subject || event.description}
                                    </p>

                                    <div className="student-event-card-actions" style={{ marginTop: 'auto' }}>
                                        {isRegistered ? (
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                {isAttended ? (
                                                    <>
                                                        <Link 
                                                            href={`/tickets/${event.id}`} 
                                                            onClick={(e) => e.stopPropagation()}
                                                            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', fontWeight: 'bold' }}
                                                            title="View Ticket"
                                                        >
                                                            🎟️ Ticket
                                                        </Link>
                                                        <Link
                                                            href={`/certificates/${event.id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: 'rgba(234, 179, 8, 0.2)', border: '1px solid rgba(234, 179, 8, 0.4)', color: '#facc15', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'none' }}
                                                            title="View Certificate"
                                                        >
                                                            🏆 Cert
                                                        </Link>
                                                        <Link
                                                            href={`/events/${event.id}/feedback`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            style={{ padding: '12px', background: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.4)', color: '#a855f7', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                                            title="Give Feedback"
                                                        >
                                                            💬
                                                        </Link>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div style={{ flex: 1, padding: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', borderRadius: '12px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 'bold', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                                            ✓ Registered
                                                        </div>
                                                        <Link href={`/tickets/${event.id}`} onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', fontSize: '1.2rem' }}>
                                                            🎟️
                                                        </Link>
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            filter === 'ENDED' ? (
                                                <div style={{ padding: '12px', background: 'rgba(var(--fg-rgb),0.05)', color: 'rgba(var(--fg-rgb),0.5)', borderRadius: '12px', textAlign: 'center', fontSize: '0.9rem' }}>
                                                    Event Completed
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleRegister(event); }}
                                                    disabled={!!registering || event.endTime < Date.now()}
                                                    style={{
                                                        width: '100%',
                                                        padding: '14px',
                                                        background: event.endTime < Date.now() ? 'var(--border)' : (registering === event.id ? 'var(--border)' : '#3b82f6'),
                                                        color: event.endTime < Date.now() ? 'var(--fg-muted)' : 'var(--fg)',
                                                        border: 'none',
                                                        borderRadius: '12px',
                                                        fontSize: '1rem',
                                                        fontWeight: 'bold',
                                                        cursor: (registering === event.id || event.endTime < Date.now()) ? 'not-allowed' : 'pointer',
                                                        boxShadow: event.endTime < Date.now() ? 'none' : '0 4px 14px 0 rgba(59, 130, 246, 0.39)',
                                                        transition: 'transform 0.1s'
                                                    }}
                                                >
                                                    {event.endTime < Date.now() ? 'Event Ended' : (registering === event.id ? 'Processing...' : 'Register Now')}
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filteredEvents.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px', opacity: 0.5 }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🌪️</div>
                        <h3>No events found matching filters</h3>
                    </div>
                )}
            </main>
        </div>
    );
}
