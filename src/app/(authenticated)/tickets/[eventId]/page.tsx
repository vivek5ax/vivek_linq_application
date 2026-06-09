'use client';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import QRCode from 'react-qr-code';
import Navbar from '@/components/Navbar';
import { useRouter } from 'next/navigation';

export default function TicketPage({ params }: { params: Promise<{ eventId: string }> }) {
    const { user } = useAuth();
    const router = useRouter();
    const [eventId, setEventId] = useState('');
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        params.then(p => {
            setEventId(p.eventId);
            if (!user) return;
            getDoc(doc(db, 'events', p.eventId)).then(snap => {
                if (snap.exists()) setEvent(snap.data());
                setLoading(false);
            });
        });
    }, [params, user]);

    if (!user || loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Ticket...</div>;

    const qrData = JSON.stringify({ uid: user.uid, eid: eventId, ts: Date.now() });

    return (
        <div className="ticket-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />

            <div className="ticket-main mobile-padding" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '120px 20px 40px' }}>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '8px' }}>Your Ticket</h1>
                    <p style={{ opacity: 0.6 }}>Present this QR code at {event?.venue}</p>
                </div>

                {/* Ticket Card */}
                <div className="ticket-card" style={{
                    width: '100%',
                    maxWidth: '360px',
                    backgroundColor: '#ffffff',
                    borderRadius: '24px',
                    color: '#0f172a',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                    border: '1px solid var(--border)',
                    position: 'relative'
                }}>
                    {/* Top Half */}
                    <div className="ticket-top" style={{ padding: '30px', background: '#ffffff', borderBottom: '2px dashed #cbd5e1', position: 'relative' }}>
                        {/* Notches */}
                        <div style={{ position: 'absolute', bottom: '-12px', left: '-12px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg)' }}></div>
                        <div style={{ position: 'absolute', bottom: '-12px', right: '-12px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg)' }}></div>

                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px', letterSpacing: '1px' }}>Event Access</div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: '900', lineHeight: '1.1', marginBottom: '16px', color: '#0f172a' }}>{event?.title}</h2>

                        <div className="ticket-meta-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                                <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#10b981', fontWeight: 'bold' }}>Starts</div>
                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>{new Date(event?.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(event?.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#ef4444', fontWeight: 'bold' }}>Ends</div>
                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>{new Date(event?.endTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(event?.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Half */}
                    <div className="ticket-bottom mobile-padding" style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#ffffff' }}>
                        <div style={{ padding: '10px', border: '4px solid #000', borderRadius: '16px', marginBottom: '20px', background: '#ffffff' }}>
                            <QRCode value={qrData} size={160} />
                        </div>

                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#0f172a' }}>{user.displayName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Standard Ticket</div>
                    </div>
                </div>

                <div className="ticket-actions" style={{ marginTop: '40px', display: 'flex', gap: '16px' }}>
                    <button onClick={() => router.back()} style={{ padding: '12px 30px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '50px', fontWeight: 'bold', border: 'none', cursor: 'pointer', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)' }}>
                        Done
                    </button>
                </div>

            </div>
        </div>
    );
}
