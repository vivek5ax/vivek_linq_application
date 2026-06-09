'use client';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { useModal } from '@/components/ui/ModalProvider';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, UserProfile, Club } from '@/types';

const SAMPLE_IMAGES = [
    "https://img.freepik.com/free-vector/cloud-services-isometric-composition-with-small-figures-people-with-computer-screens_1284-30497.jpg?t=st=1767964951~exp=1767968551~hmac=a838f4281bc60e4ece2d61e9552f22de1637384ea5eb3c2d0cd1886d369671af",
];

export default function EventDetailsPage({ params }: { params: Promise<{ eventId: string }> }) {
    const { user } = useAuth();
    const router = useRouter();
    const [event, setEvent] = useState<Event | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Event>>({});
    const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
    const [registering, setRegistering] = useState(false);
    const [showTicket, setShowTicket] = useState(false);
    const [club, setClub] = useState<Club | null>(null);
    const [showClubDetails, setShowClubDetails] = useState(false);
    const { showAlert, showConfirm } = useModal();

    useEffect(() => {
        params.then(p => {
            getDoc(doc(db, 'events', p.eventId)).then(snap => {
                if (snap.exists()) {
                    const evt = { id: snap.id, ...snap.data() } as Event;
                    setEvent(evt);
                    if (evt.clubId) {
                        getDoc(doc(db, 'clubs', evt.clubId)).then(clubSnap => {
                            if (clubSnap.exists()) {
                                setClub({ id: clubSnap.id, ...clubSnap.data() } as Club);
                            }
                        });
                    }
                }
                setLoading(false);
            });
        });
    }, [params]);

    useEffect(() => {
        if (user) {
            getDoc(doc(db, 'users', user.uid)).then(snap => {
                if (snap.exists()) {
                    setUserProfile(snap.data() as UserProfile);
                }
            });
        } else {
            setUserProfile(null);
        }
    }, [user]);

    useEffect(() => {
        if (user && event) {
            getDoc(doc(db, `users/${user.uid}/registrations/${event.id}`)).then(snap => {
                setIsRegistered(snap.exists());
            });
        }
    }, [user, event]);

    const handleSave = async () => {
        if (!event) return;
        try {
            await updateDoc(doc(db, 'events', event.id), editForm);
            setEvent({ ...event, ...editForm });
            setIsEditing(false);
            showAlert({ title: "Event Updated", message: "Your changes have been saved successfully.", type: "success" });
        } catch (e) {
            console.error(e);
            showAlert({ title: "Update Failed", message: "There was an error saving your changes.", type: "error" });
        }
    };

    const handleRegister = async () => {
        if (!user || !userProfile || !event) return;
        setRegistering(true);
        try {
            const { writeBatch, increment } = await import('firebase/firestore');
            const batch = writeBatch(db);

            const eventRegRef = doc(db, `events/${event.id}/registrations/${user.uid}`);
            batch.set(eventRegRef, {
                id: eventRegRef.id,
                eventId: event.id,
                userId: user.uid,
                userEmail: userProfile.email,
                userName: userProfile.displayName || '',
                userCollegeId: userProfile.homeCollegeId || '',
                userBranch: userProfile.branch || '',
                status: 'REGISTERED',
                registeredAt: Date.now()
            });

            const userRegRef = doc(db, `users/${user.uid}/registrations/${event.id}`);
            batch.set(userRegRef, {
                eventId: event.id,
                registeredAt: Date.now()
            });

            batch.update(doc(db, 'events', event.id), {
                registrationCount: increment(1)
            });

            await batch.commit();
            setIsRegistered(true);
            setEvent({ ...event, registrationCount: (event.registrationCount || 0) + 1 });
            showAlert({ title: "Registered Successfully", message: "You have successfully registered for this event. See you there!", type: "success" });
        } catch (e) {
            console.error("Registration failed", e);
            showAlert({ title: "Registration Failed", message: "An error occurred while registering. Please try again.", type: "error" });
        } finally {
            setRegistering(false);
        }
    };

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--fg)' }}>Loading event details...</div>;
    if (!event) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--fg)' }}>Event not found</div>;

    const imageSrc = event.posterURL || SAMPLE_IMAGES[0];
    const isAdminView = Boolean(userProfile && userProfile.clubId === event.clubId && (userProfile.role === 'club_admin' || userProfile.role === 'club_member'));

    return (
        <div className="event-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />

            <main className="event-main" style={{ maxWidth: isAdminView ? '1200px' : '900px', margin: '0 auto', padding: '0 24px', paddingTop: '40px', paddingBottom: '80px', transition: 'max-width 0.3s' }}>
                
                {/* Back Link */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>

                {/* Hero / Header */}
                <div className="event-hero-card" style={{ position: 'relative', borderRadius: '32px', overflow: 'hidden', marginBottom: '40px', minHeight: '300px', background: 'var(--bg-card)', border: '1px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
                    <div style={{ position: 'absolute', inset: 0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageSrc} alt="Event Poster" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }} referrerPolicy="no-referrer" />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, var(--bg) 20%, transparent), linear-gradient(to top, var(--bg) 5%, transparent)' }}></div>
                    </div>

                    <div className="event-hero-details" style={{ position: 'absolute', bottom: '40px', left: '40px', right: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                        {isEditing && isAdminView ? (
                            <>
                                <input
                                    className="input-fld"
                                    style={{ fontSize: '2.5rem', fontWeight: '900', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(var(--fg-rgb),0.2)', color: 'var(--fg)', marginBottom: '10px', width: '100%', maxWidth: '800px' }}
                                    value={editForm.title ?? event.title ?? ''}
                                    onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                />
                                <input
                                    className="input-fld"
                                    style={{ fontSize: '1.2rem', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(var(--fg-rgb),0.2)', color: 'var(--fg)', marginBottom: '20px', width: '100%', maxWidth: '800px' }}
                                    value={editForm.subject ?? event.subject ?? ''}
                                    onChange={e => setEditForm({ ...editForm, subject: e.target.value })}
                                    placeholder="Subject (Aim of the event)"
                                />
                            </>
                        ) : (
                            <>
                                <h1 className="mobile-text-md" style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '8px', maxWidth: '800px', textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>{event.title}</h1>
                                {event.subject && <h2 style={{ fontSize: '1.4rem', fontWeight: '400', marginBottom: '24px', opacity: 0.8, maxWidth: '800px' }}>{event.subject}</h2>}
                            </>
                        )}

                        <div className="event-meta-row" style={{ display: 'flex', gap: '24px', opacity: 0.9, fontSize: '1rem', flexWrap: 'wrap' }}>
                            {isEditing && isAdminView ? (
                                <input
                                    className="input-fld"
                                    value={editForm.venue ?? event.venue ?? ''}
                                    onChange={e => setEditForm({ ...editForm, venue: e.target.value })}
                                />
                            ) : (
                                <>
                                    <span className="mobile-tag" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(var(--fg-rgb),0.1)', padding: '8px 16px', borderRadius: '20px', backdropFilter: 'blur(10px)' }}>📍 {event.venue}</span>
                                    <span className="mobile-tag" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(16,185,129,0.15)', color: '#10b981', padding: '8px 16px', borderRadius: '20px', backdropFilter: 'blur(10px)', border: '1px solid rgba(16,185,129,0.3)', fontWeight: 'bold' }}>STARTS: {new Date(event.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    <span className="mobile-tag" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', padding: '8px 16px', borderRadius: '20px', backdropFilter: 'blur(10px)', border: '1px solid rgba(239,68,68,0.3)', fontWeight: 'bold' }}>ENDS: {new Date(event.endTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    <span className="mobile-tag" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(59,130,246,0.2)', color: '#93c5fd', padding: '8px 16px', borderRadius: '20px', backdropFilter: 'blur(10px)', border: '1px solid rgba(59,130,246,0.3)' }}>🎓 {event.collegeId === 'Global_College' ? 'Global Event' : event.collegeId}</span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Admin Actions in Hero */}
                    {isAdminView && (
                        <div className="event-hero-actions" style={{ position: 'absolute', top: '30px', right: '30px', display: 'flex', gap: '12px' }}>
                            {isEditing ? (
                                <>
                                    <button onClick={handleSave} style={{ padding: '10px 24px', background: '#22c55e', color: '#000', fontWeight: 'bold', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>Save</button>
                                    <button onClick={() => setIsEditing(false)} style={{ padding: '10px 24px', background: 'rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>Cancel</button>
                                </>
                            ) : (
                                <button onClick={() => { setIsEditing(true); setEditForm(event); }} style={{ padding: '10px 24px', background: 'rgba(var(--fg-rgb),0.1)', backdropFilter: 'blur(10px)', color: 'var(--fg)', borderRadius: '12px', border: '1px solid rgba(var(--fg-rgb),0.2)', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.2)'} onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'}>
                                    Edit Details
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Content Grid */}
                <div className="event-content-grid mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) 1.2fr', gap: '40px', alignItems: 'start' }}>
                    {/* Left Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        {/* Description */}
                        <div className="mobile-compact-card" style={{ background: 'rgba(var(--fg-rgb),0.02)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '20px', color: 'var(--fg)' }}>About This Event</h3>
                            {isEditing && isAdminView ? (
                                <textarea
                                    className="input-fld"
                                    style={{ width: '100%', minHeight: '300px', background: 'var(--input-bg)', color: 'var(--fg)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(var(--fg-rgb),0.2)', fontSize: '1rem', lineHeight: '1.6' }}
                                    value={editForm.description ?? event.description ?? ''}
                                    onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            ) : (
                                <div style={{ lineHeight: '1.8', opacity: 0.85, whiteSpace: 'pre-line', fontSize: '1.05rem', color: 'var(--fg)' }}>
                                    {event.description || "No description provided."}
                                </div>
                            )}
                        </div>

                        {/* Club Details Section */}
                        {club && !isAdminView && (
                            <div className="mobile-compact-card" style={{ background: 'rgba(var(--fg-rgb),0.02)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--fg)', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontSize: '1.8rem' }}>🏢</span> Organized By
                                    </h3>
                                    <button 
                                        onClick={() => setShowClubDetails(!showClubDetails)}
                                        style={{ padding: '10px 24px', background: showClubDetails ? 'rgba(var(--fg-rgb),0.1)' : 'linear-gradient(135deg, #3b82f6, #8b5cf6)', border: showClubDetails ? '1px solid rgba(var(--fg-rgb),0.2)' : 'none', color: 'var(--fg)', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s', boxShadow: showClubDetails ? 'none' : '0 4px 15px rgba(59,130,246,0.3)' }}
                                    >
                                        {showClubDetails ? 'Hide Club Details' : 'View Club Details'}
                                    </button>
                                </div>
                                
                                {showClubDetails && (
                                    <div style={{ padding: '24px', background: 'var(--input-bg)', borderRadius: '16px', border: '1px solid rgba(var(--fg-rgb),0.05)', display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                            <div style={{ width: '70px', height: '70px', borderRadius: '16px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 'bold', overflow: 'hidden', boxShadow: '0 8px 20px rgba(0,0,0,0.2)' }}>
                                                {club.logoURL ? <img src={club.logoURL} alt={club.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" /> : club.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 style={{ fontSize: '1.5rem', fontWeight: '900', margin: '0 0 4px 0', textShadow: '0 2px 4px var(--input-bg)' }}>{club.name}</h4>
                                                <div style={{ fontSize: '0.95rem', color: 'var(--fg-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span>🎓</span> {club.collegeId === 'Global_College' ? 'Global Level' : club.collegeId}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div style={{ lineHeight: '1.7', color: 'var(--fg)', fontSize: '1rem', background: 'rgba(var(--fg-rgb),0.02)', padding: '16px', borderRadius: '12px' }}>
                                            {club.description || "No description provided for this club."}
                                        </div>
                                        
                                        {club.socialMedia && Object.entries(club.socialMedia).filter(([_, v]) => v).length > 0 && (
                                            <div style={{ display: 'flex', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
                                                {club.socialMedia.instagram && (
                                                    <a href={club.socialMedia.instagram} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(236,72,153,0.1)', color: '#f472b6', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textDecoration: 'none', border: '1px solid rgba(236,72,153,0.2)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(236,72,153,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(236,72,153,0.1)'}>📷 Instagram</a>
                                                )}
                                                {club.socialMedia.linkedin && (
                                                    <a href={club.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textDecoration: 'none', border: '1px solid rgba(59,130,246,0.2)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.1)'}>💼 LinkedIn</a>
                                                )}
                                                {club.socialMedia.twitter && (
                                                    <a href={club.socialMedia.twitter} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(14,165,233,0.1)', color: '#38bdf8', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textDecoration: 'none', border: '1px solid rgba(14,165,233,0.2)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,165,233,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(14,165,233,0.1)'}>🐦 Twitter</a>
                                                )}
                                                {club.socialMedia.website && (
                                                    <a href={club.socialMedia.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(var(--fg-rgb),0.1)', color: 'var(--bg-card)', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', textDecoration: 'none', border: '1px solid rgba(var(--fg-rgb),0.2)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'}>🌐 Website</a>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Core Actions */}
                        {isAdminView && (
                            <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
                                <Link href={`/events/${event.id}/attendees`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'linear-gradient(145deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))', border: '1px solid rgba(59, 130, 246, 0.3)', color: 'var(--fg)', borderRadius: '24px', fontWeight: 'bold', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 20px rgba(59, 130, 246, 0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(59, 130, 246, 0.25)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.1))'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.1)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))'; }}>
                                    <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 4px 10px rgba(59, 130, 246, 0.5))' }}>👥</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Attendance</span>
                                </Link>

                                <Link href={`/events/${event.id}/analytics`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'linear-gradient(145deg, rgba(168, 85, 247, 0.15), rgba(168, 85, 247, 0.05))', border: '1px solid rgba(168, 85, 247, 0.3)', color: 'var(--fg)', borderRadius: '24px', fontWeight: 'bold', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 20px rgba(168, 85, 247, 0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(168, 85, 247, 0.25)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(168, 85, 247, 0.2), rgba(168, 85, 247, 0.1))'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(168, 85, 247, 0.1)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(168, 85, 247, 0.15), rgba(168, 85, 247, 0.05))'; }}>
                                    <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 4px 10px rgba(168, 85, 247, 0.5))' }}>📊</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Analytics</span>
                                </Link>
                                
                                <Link href={`/events/${event.id}/feedback`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'linear-gradient(145deg, rgba(234, 179, 8, 0.15), rgba(234, 179, 8, 0.05))', border: '1px solid rgba(234, 179, 8, 0.3)', color: 'var(--fg)', borderRadius: '24px', fontWeight: 'bold', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 20px rgba(234, 179, 8, 0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(234, 179, 8, 0.25)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(234, 179, 8, 0.2), rgba(234, 179, 8, 0.1))'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(234, 179, 8, 0.1)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(234, 179, 8, 0.15), rgba(234, 179, 8, 0.05))'; }}>
                                    <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 4px 10px rgba(234, 179, 8, 0.5))' }}>💬</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Feedback</span>
                                </Link>

                                <Link href={`/events/${event.id}/updates`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'linear-gradient(145deg, rgba(236, 72, 153, 0.15), rgba(236, 72, 153, 0.05))', border: '1px solid rgba(236, 72, 153, 0.3)', color: 'var(--fg)', borderRadius: '24px', fontWeight: 'bold', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 20px rgba(236, 72, 153, 0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(236, 72, 153, 0.25)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(236, 72, 153, 0.2), rgba(236, 72, 153, 0.1))'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(236, 72, 153, 0.1)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(236, 72, 153, 0.15), rgba(236, 72, 153, 0.05))'; }}>
                                    <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 4px 10px rgba(236, 72, 153, 0.5))' }}>📢</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Updates</span>
                                </Link>
                                
                                {(() => {
                                    const now = Date.now();
                                    const isEnded = event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED' || now > event.endTime;
                                    const notStarted = now < event.startTime;
                                    
                                    if (isEnded || notStarted) {
                                        return (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)', color: 'var(--fg-muted)', borderRadius: '24px', fontWeight: 'bold', cursor: 'not-allowed', opacity: 0.6 }}>
                                                <span style={{ fontSize: '2.5rem', filter: 'grayscale(1)' }}>📷</span>
                                                <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Scan QR ({notStarted ? 'Not Started' : 'Closed'})</span>
                                            </div>
                                        );
                                    }
                                    
                                    return (
                                        <Link href={`/events/${event.id}/scan`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '24px 16px', background: 'linear-gradient(145deg, rgba(34, 197, 94, 0.15), rgba(34, 197, 94, 0.05))', border: '1px solid rgba(34, 197, 94, 0.3)', color: '#bbf7d0', borderRadius: '24px', fontWeight: 'bold', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 20px rgba(34, 197, 94, 0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(34, 197, 94, 0.25)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.1))'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(34, 197, 94, 0.1)'; e.currentTarget.style.background = 'linear-gradient(145deg, rgba(34, 197, 94, 0.15), rgba(34, 197, 94, 0.05))'; }}>
                                            <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 4px 10px rgba(34, 197, 94, 0.5))' }}>📷</span>
                                            <span style={{ textAlign: 'center', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Scan QR</span>
                                        </Link>
                                    );
                                })()}
                            </div>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="mobile-static" style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '120px' }}>
                        {isAdminView ? (
                            <>
                                {/* Stats Card */}
                                <div style={{ background: 'linear-gradient(145deg, rgba(var(--fg-rgb),0.05), rgba(var(--fg-rgb),0.01))', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '24px', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                                    <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--fg-muted)', fontWeight: '800', letterSpacing: '1px', marginBottom: '12px' }}>Total Registrations</div>
                                    <div style={{ fontSize: '4.5rem', fontWeight: '900', color: 'var(--fg)', lineHeight: '1', marginBottom: '8px', textShadow: '0 4px 12px rgba(59,130,246,0.4)' }}>{event.registrationCount || 0}</div>
                                    <div style={{ padding: '6px 16px', background: event.eventStatus === 'COMPLETED' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)', color: event.eventStatus === 'COMPLETED' ? '#fca5a5' : '#86efac', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                        {event.eventStatus || 'UPCOMING'}
                                    </div>
                                </div>



                                {/* Export Action */}
                                {userProfile?.role !== 'club_member' && (
                                <div style={{ marginTop: '16px' }}>
                                    <button 
                                        onClick={async () => {
                                            if (event.eventStatus !== 'COMPLETED') {
                                                showAlert({ title: "Action Not Allowed", message: "You can only export the attendance list after the event is ended.", type: "warning" });
                                                return;
                                            }
                                            showConfirm({
                                                title: "Export Attendees?",
                                                message: "Export attendees list? This enables College Admins to download the locked attendance data.",
                                                type: "info",
                                                confirmText: "Export",
                                                onConfirm: async () => {
                                                    try {
                                                        await updateDoc(doc(db, 'events', event.id), { attendeesExported: true });
                                                        setEvent({ ...event, attendeesExported: true });
                                                        showAlert({ title: "Export Successful", message: "Attendees successfully exported for College Admin access.", type: "success" });
                                                    } catch (e) {
                                                        console.error(e);
                                                        showAlert({ title: "Export Failed", message: "Failed to export attendees. Please try again.", type: "error" });
                                                    }
                                                }
                                            });
                                        }}
                                        disabled={event.attendeesExported || event.eventStatus !== 'COMPLETED'}
                                        style={{ width: '100%', padding: '16px', background: event.attendeesExported || event.eventStatus !== 'COMPLETED' ? 'rgba(var(--fg-rgb),0.05)' : 'linear-gradient(135deg, #0ea5e9, #3b82f6)', color: event.attendeesExported || event.eventStatus !== 'COMPLETED' ? 'var(--fg-muted)' : 'var(--fg)', borderRadius: '14px', fontWeight: 'bold', border: 'none', cursor: event.attendeesExported || event.eventStatus !== 'COMPLETED' ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                    >
                                        {event.attendeesExported ? (
                                            <><span>✅</span> Attendees Exported</>
                                        ) : event.eventStatus !== 'COMPLETED' ? (
                                            <><span>🔒</span> End Event To Export</>
                                        ) : (
                                            <><span>📤</span> Export Locked Attendance</>
                                        )}
                                    </button>
                                </div>
                                )}

                                {/* Lifecycle Actions */}
                                {userProfile?.role !== 'club_member' && (
                                <div style={{ background: 'rgba(var(--fg-rgb),0.02)', padding: '24px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--fg-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Lifecycle Management</div>
                                    
                                    {event.eventStatus !== 'COMPLETED' ? (
                                        <button
                                            onClick={() => {
                                                showConfirm({
                                                    title: "End Event?",
                                                    message: "Are you sure you want to END this event? This will permanently stop registrations and mark the event as completed.",
                                                    type: "warning",
                                                    confirmText: "End Event",
                                                    onConfirm: async () => {
                                                        await updateDoc(doc(db, 'events', event.id), { eventStatus: 'COMPLETED' });
                                                        setEvent({ ...event, eventStatus: 'COMPLETED' });
                                                    }
                                                });
                                            }}
                                            style={{ width: '100%', padding: '16px', background: '#ef4444', color: 'var(--fg)', borderRadius: '14px', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '1rem', transition: 'background 0.2s' }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'} 
                                            onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                                        >
                                            <span>🛑</span> End Event
                                        </button>
                                    ) : (
                                        !event.certificatesIssued ? (
                                            <button
                                                onClick={() => {
                                                    showConfirm({
                                                        title: "Issue Certificates?",
                                                        message: "Are you sure you want to automatically issue certificates to all verified attendees? They will be notified.",
                                                        type: "info",
                                                        confirmText: "Issue Certificates",
                                                        onConfirm: async () => {
                                                            const btn = document.getElementById('issue-btn');
                                                            if (btn) btn.innerText = "Issuing...";

                                                            try {
                                                                const { collection, getDocs, writeBatch } = await import('firebase/firestore');

                                                                const regsRef = collection(db, `events/${event.id}/registrations`);
                                                                const regSnap = await getDocs(regsRef);
                                                                const attendees = regSnap.docs.map(d => d.data()).filter(d => d.attended);

                                                                if (attendees.length === 0) {
                                                                    showAlert({ title: "No Attendees", message: "No attendees found to issue certificates to.", type: "warning" });
                                                                    if (btn) btn.innerText = "🏆 Issue Certificates";
                                                                    return;
                                                                }

                                                                const batch = writeBatch(db);

                                                                attendees.forEach(student => {
                                                                    const certRef = doc(collection(db, `users/${student.userId}/certificates`));
                                                                    batch.set(certRef, {
                                                                        eventId: event.id,
                                                                        eventName: event.title,
                                                                        eventDate: event.startTime,
                                                                        issuedAt: Date.now(),
                                                                        studentName: student.userName,
                                                                        studentEmail: student.userEmail,
                                                                        collegeName: event.collegeId === 'Global_College' ? 'CMRIT' : event.collegeId
                                                                    });
                                                                });

                                                                batch.update(doc(db, 'events', event.id), { certificatesIssued: true });
                                                                await batch.commit();
                                                                showAlert({ title: "Success!", message: `Successfully issued ${attendees.length} certificates!`, type: "success" });
                                                                setEvent({ ...event, certificatesIssued: true });
                                                            } catch (e) {
                                                                console.error(e);
                                                                showAlert({ title: "Error", message: "Failed to issue certificates. Please try again.", type: "error" });
                                                                if (btn) btn.innerText = "🏆 Issue Certificates";
                                                            }
                                                        }
                                                    });
                                                }}
                                                id="issue-btn"
                                                style={{ width: '100%', padding: '16px', background: 'linear-gradient(135deg, #eab308, #d97706)', color: 'var(--fg)', borderRadius: '14px', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '1rem', boxShadow: '0 4px 15px rgba(234,179,8,0.3)' }}
                                            >
                                                🏆 Issue Certificates
                                            </button>
                                        ) : (
                                            <div style={{ padding: '16px', background: 'rgba(34, 197, 94, 0.1)', color: '#4ade80', borderRadius: '14px', fontWeight: 'bold', textAlign: 'center', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                                                ✅ Certificates Issued
                                            </div>
                                        )
                                    )}
                                </div>
                                )}
                            </>
                        ) : (
                            <div className="mobile-compact-card" style={{ padding: '32px', background: 'rgba(var(--fg-rgb),0.02)', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)', textAlign: 'center' }}>
                                {!user ? (
                                    <>
                                        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎟️</div>
                                        <h4 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--fg)', marginBottom: '10px' }}>Join this event</h4>
                                        <p style={{ opacity: 0.7, marginBottom: '24px' }}>You must be logged in to reserve a ticket.</p>
                                        <Link href="/login" style={{ display: 'inline-block', width: '100%', padding: '16px', background: '#3b82f6', color: 'var(--fg)', fontWeight: 'bold', borderRadius: '16px', textDecoration: 'none' }}>
                                            Log in to Register
                                        </Link>
                                    </>
                                ) : isRegistered === null ? (
                                    <div className="mobile-padding" style={{ padding: '40px', opacity: 0.5 }}>Checking your ticket...</div>
                                ) : isRegistered ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        {showTicket ? (
                                            <div style={{ 
                                                backgroundColor: 'var(--fg)', 
                                                borderRadius: '20px', 
                                                color: '#000', 
                                                overflow: 'hidden', 
                                                boxShadow: '0 20px 40px var(--input-bg)',
                                                textAlign: 'left'
                                            }}>
                                                <div style={{ padding: '24px', background: 'var(--bg-card)', borderBottom: '2px dashed var(--border)' }}>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '8px' }}>Event Access</div>
                                                    <h2 style={{ fontSize: '1.4rem', fontWeight: '900', lineHeight: '1.2', marginBottom: '16px' }}>{event.title}</h2>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                                        <div>
                                                            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#10b981', fontWeight: 'bold' }}>Starts</div>
                                                            <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{new Date(event.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#ef4444', fontWeight: 'bold' }}>Ends</div>
                                                            <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{new Date(event.endTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                    <div style={{ padding: '8px', border: '3px solid #000', borderRadius: '12px', marginBottom: '16px' }}>
                                                        <QRCode value={JSON.stringify({ uid: user.uid, eid: event.id, ts: Date.now() })} size={140} />
                                                    </div>
                                                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{user.displayName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Standard Ticket</div>
                                                </div>
                                                <button onClick={() => setShowTicket(false)} style={{ width: '100%', padding: '16px', background: 'var(--bg)', color: 'var(--fg-muted)', border: 'none', borderTop: '1px solid #e2e8f0', cursor: 'pointer', fontWeight: 'bold' }}>
                                                    Hide Ticket
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
                                                <h4 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#86efac', marginBottom: '10px' }}>You&apos;re registered!</h4>
                                                <p style={{ opacity: 0.7, marginBottom: '24px' }}>Your spot is secured. Have your ticket ready at the entrance.</p>
                                                <button 
                                                    onClick={() => setShowTicket(true)}
                                                    style={{ width: '100%', padding: '16px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)', color: '#86efac', fontWeight: 'bold', borderRadius: '16px', cursor: 'pointer' }}
                                                >
                                                    🎟️ Show Ticket
                                                </button>
                                            </>
                                        )}
                                        <Link href={`/events/${event.id}/updates`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', width: '100%', padding: '16px', background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(236, 72, 153, 0.05))', border: '1px solid rgba(236, 72, 153, 0.3)', color: '#fbcfe8', fontWeight: 'bold', borderRadius: '16px', textDecoration: 'none', transition: 'all 0.2s' }}>
                                            <span style={{ fontSize: '1.2rem' }}>📢</span> View Event Updates
                                        </Link>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🌟</div>
                                        <h4 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--fg)', marginBottom: '10px' }}>Join this event</h4>
                                        <p style={{ opacity: 0.7, marginBottom: '24px' }}>Register now to reserve your spot.</p>
                                        <button 
                                            onClick={handleRegister} 
                                            disabled={registering || event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED'}
                                            style={{ width: '100%', padding: '16px', background: '#3b82f6', color: 'var(--fg)', fontWeight: 'bold', borderRadius: '16px', border: 'none', cursor: (event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED') ? 'not-allowed' : 'pointer', opacity: registering || event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED' ? 0.7 : 1 }}
                                        >
                                            {(event.eventStatus === 'COMPLETED' || event.eventStatus === 'CANCELLED') ? 'Registration Closed' : registering ? 'Registering...' : 'Register Now'}
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
