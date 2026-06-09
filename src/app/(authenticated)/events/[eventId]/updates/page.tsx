'use client';

import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { Event, EventUpdate, UserProfile } from '@/types';
import { collection, doc, getDoc, addDoc, onSnapshot, query, orderBy, deleteDoc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useModal } from '@/components/ui/ModalProvider';

export default function UpdatesPage() {
    const { user } = useAuth();
    const params = useParams();
    const eventId = params.eventId as string;
    const router = useRouter();
    const { showAlert, showConfirm } = useModal();

    const [event, setEvent] = useState<Event | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [updates, setUpdates] = useState<EventUpdate[]>([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
    const [sending, setSending] = useState(false);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!user || !eventId) return;

        const fetchData = async () => {
            try {
                // Fetch Event
                const eventSnap = await getDoc(doc(db, 'events', eventId));
                if (!eventSnap.exists()) {
                    router.push('/dashboard');
                    return;
                }
                const eventData = { id: eventSnap.id, ...eventSnap.data() } as Event;
                setEvent(eventData);

                // Fetch Registration Status
                const regSnap = await getDoc(doc(db, `events/${eventId}/registrations`, user.uid));
                setIsRegistered(regSnap.exists());
            } catch (err) {
                console.error('Error fetching event data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, eventId, router]);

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
        if (!eventId) return;

        const q = query(
            collection(db, `events/${eventId}/updates`),
            orderBy('createdAt', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const updatesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as EventUpdate[];
            setUpdates(updatesData);
            
            // Auto scroll to bottom when new messages arrive
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        });

        return () => unsubscribe();
    }, [eventId]);

    const isAdminView = userProfile && event && (
        userProfile.role === 'platform_admin' || 
        userProfile.role === 'college_admin' || 
        ((userProfile.role === 'club_admin' || userProfile.role === 'club_member') && userProfile.clubId === event.clubId)
    );

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const myMessagesCount = updates.filter(u => u.authorId === user?.uid).length;
        if (!newMessage.trim() || !user || (!isAdminView && !isRegistered)) return;
        if (!isAdminView && myMessagesCount >= 3) return;

        setSending(true);
        try {
            await addDoc(collection(db, `events/${eventId}/updates`), {
                eventId,
                message: newMessage.trim(),
                authorName: user.displayName || 'User',
                authorId: user.uid,
                isAdminMessage: isAdminView || false,
                createdAt: Date.now()
            });
            setNewMessage('');
        } catch (err) {
            console.error("Error sending update:", err);
            showAlert({ title: "Send Failed", message: "Failed to send update. Please try again.", type: "error" });
        } finally {
            setSending(false);
        }
    };

    const handleDelete = async (updateId: string) => {
        if (!isAdminView) return;
        showConfirm({
            title: "Delete Update",
            message: "Are you sure you want to delete this update? This action cannot be undone.",
            type: "warning",
            confirmText: "Delete",
            onConfirm: async () => {
                try {
                    await deleteDoc(doc(db, `events/${eventId}/updates`, updateId));
                } catch (err) {
                    console.error("Error deleting update:", err);
                    showAlert({ title: "Delete Failed", message: "Failed to delete update.", type: "error" });
                }
            }
        });
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
                <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            </div>
        );
    }

    if (!event) return null;

    if (!isAdminView && !isRegistered) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)', color: 'var(--fg)', padding: '20px' }}>
                <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🔒</div>
                <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '10px' }}>Access Denied</h1>
                <p style={{ opacity: 0.7, marginBottom: '20px' }}>Only registered students and admins can view event updates.</p>
                <Link href={`/events/${eventId}`} style={{ padding: '12px 24px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '12px', fontWeight: 'bold', textDecoration: 'none' }}>
                    Return to Event
                </Link>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', textDecoration: 'none', transition: 'background 0.2s', border: 'none', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'}>
                    ←
                </button>
                <div>
                    <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>📢 Broadcast Channel</h1>
                    <div style={{ fontSize: '0.85rem', opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>{event.title}</div>
                </div>
            </header>

            {/* Updates Feed */}
            <main style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '800px', margin: '0 auto', width: '100%', overflowY: 'auto' }}>
                {updates.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.5, padding: '40px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '16px', filter: 'grayscale(1)' }}>📢</div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>No Updates Yet</h3>
                        <p style={{ textAlign: 'center', maxWidth: '300px' }}>{isAdminView ? "Send a message to broadcast to all registered students." : "The event organizers haven't posted any updates yet."}</p>
                    </div>
                ) : (
                    <>
                        <div style={{ textAlign: 'center', fontSize: '0.75rem', opacity: 0.5, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            You joined the channel
                        </div>
                        {updates.map((update, index) => {
                            const date = new Date(update.createdAt);
                            const isToday = date.toDateString() === new Date().toDateString();
                            const timeString = isToday ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                            
                            // Handle older messages that were sent before we added authorId (all old messages were sent by admins)
                            const isMyMessage = update.authorId === user?.uid || (!update.authorId && isAdminView && update.authorName === user?.displayName);
                            const isAdminMsg = update.isAdminMessage === true || !update.authorId;

                            let bgColor, borderColor, textColor, authorColor;

                            if (isMyMessage) {
                                bgColor = '#059669'; // Green
                                borderColor = 'none';
                                textColor = 'var(--fg)';
                                authorColor = '#10b981';
                            } else if (isAdminMsg) {
                                bgColor = 'rgba(59, 130, 246, 0.2)'; // Blue
                                borderColor = '1px solid rgba(59, 130, 246, 0.4)';
                                textColor = '#eff6ff';
                                authorColor = '#3b82f6';
                            } else {
                                // Other students
                                bgColor = 'rgba(96, 165, 250, 0.08)'; // Less intense blue
                                borderColor = '1px solid rgba(96, 165, 250, 0.15)';
                                textColor = 'var(--bg-card)';
                                authorColor = '#60a5fa';
                            }

                            return (
                                <div key={update.id} style={{ display: 'flex', flexDirection: 'column', alignSelf: isMyMessage ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px', margin: isMyMessage ? '0 12px 0 0' : '0 0 0 12px', alignSelf: isMyMessage ? 'flex-end' : 'flex-start', flexDirection: isMyMessage ? 'row-reverse' : 'row' }}>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: authorColor }}>{update.authorName}</span>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>{timeString}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isMyMessage ? 'row-reverse' : 'row' }}>
                                        <div style={{ background: bgColor, border: borderColor, padding: '16px 20px', borderRadius: isMyMessage ? '20px 20px 4px 20px' : '4px 20px 20px 20px', fontSize: '1rem', lineHeight: '1.5', color: textColor, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                                            {update.message}
                                        </div>
                                        {isAdminView && (
                                            <button 
                                                onClick={() => handleDelete(update.id)}
                                                style={{ background: 'transparent', border: 'none', color: '#ef4444', opacity: 0.5, cursor: 'pointer', fontSize: '1.2rem', padding: '4px' }}
                                                title="Delete Update"
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </main>

            {/* Input Area */}
            {(isAdminView || isRegistered) && (() => {
                const myMessagesCount = updates.filter(u => u.authorId === user?.uid).length;
                const messagesLeft = 3 - myMessagesCount;
                const isAtLimit = !isAdminView && messagesLeft <= 0;

                return (
                    <div style={{ borderTop: '1px solid var(--border)', background: 'var(--bg)', padding: '20px', position: 'sticky', bottom: 0, zIndex: 10 }}>
                        <form onSubmit={handleSend} style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', gap: '12px' }}>
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder={isAtLimit ? "Maximum limit of 3 messages reached." : "Type a message to the discussion channel..."}
                                disabled={sending || isAtLimit}
                                style={{ flex: 1, padding: '16px 24px', borderRadius: '24px', border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--fg)', fontSize: '1rem', outline: 'none', opacity: isAtLimit ? 0.5 : 1 }}
                            />
                            <button 
                                type="submit" 
                                disabled={!newMessage.trim() || sending || isAtLimit}
                                style={{ padding: '0 30px', borderRadius: '24px', background: !newMessage.trim() || sending || isAtLimit ? 'rgba(var(--fg-rgb),0.1)' : '#ec4899', color: !newMessage.trim() || sending || isAtLimit ? 'rgba(var(--fg-rgb),0.4)' : 'var(--fg)', border: 'none', fontWeight: 'bold', cursor: !newMessage.trim() || sending || isAtLimit ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
                            >
                                {sending ? 'Sending...' : 'Send'}
                            </button>
                        </form>
                        {!isAdminView && isAtLimit ? (
                            <div style={{ textAlign: 'center', color: '#ef4444', fontSize: '0.85rem', marginTop: '12px', fontWeight: 'bold' }}>
                                You have reached the maximum limit of 3 messages for this event.
                            </div>
                        ) : !isAdminView && !isAtLimit ? (
                            <div style={{ textAlign: 'center', color: '#f59e0b', fontSize: '0.85rem', marginTop: '12px', fontWeight: 'bold' }}>
                                ⚠️ You have {messagesLeft} messages left. Please only send useful messages if you require assistance.
                            </div>
                        ) : null}
                    </div>
                );
            })()}
        </div>
    );
}
