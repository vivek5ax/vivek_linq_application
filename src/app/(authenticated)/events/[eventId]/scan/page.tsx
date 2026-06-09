'use client';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Navbar from '@/components/Navbar';
import { useParams, useRouter } from 'next/navigation';

type ScannedStudent = {
    uid: string;
    name: string;
    email: string;
    attended: boolean;
};

export default function ScanPage() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const eventId = params.eventId as string;

    const [scanning, setScanning] = useState(true);
    const [manualEmail, setManualEmail] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [message, setMessage] = useState('');
    const [lastScanned, setLastScanned] = useState('');

    // Modal State
    const [scannedStudent, setScannedStudent] = useState<ScannedStudent | null>(null);

    const handleScan = async (rawValue: string) => {
        if (!rawValue || status === 'PROCESSING' || scannedStudent) return;

        // Prevent double scanning
        if (rawValue === lastScanned && status === 'SUCCESS') return;
        setLastScanned(rawValue);

        setStatus('PROCESSING');
        setMessage('Fetching ticket details...');

        try {
            let uid = rawValue;
            try {
                const data = JSON.parse(rawValue);
                if (data.uid) uid = data.uid;
                if (data.eid && data.eid !== eventId) {
                    throw new Error("Ticket is for a different event!");
                }
            } catch (e) {
                // Not JSON, use raw
            }

            // Fetch Registration
            const regRef = doc(db, `events/${eventId}/registrations/${uid}`);
            const snap = await getDoc(regRef);

            if (!snap.exists()) {
                throw new Error("User NOT registered for this event.");
            }

            const data = snap.data();
            
            // Show Modal instead of auto-marking
            setScannedStudent({
                uid,
                name: data.userName || "Student",
                email: data.userEmail || "",
                attended: !!data.attended
            });
            
            setScanning(false);
            setStatus('IDLE');
            setMessage('');

        } catch (e: any) {
            console.error(e);
            setStatus('ERROR');
            setMessage(e.message || "Invalid Ticket");
            setTimeout(() => { setStatus('IDLE'); setMessage(''); setLastScanned(''); }, 3000);
        }
    };

    const handleReject = () => {
        setScannedStudent(null);
        setScanning(true);
        setStatus('IDLE');
        setMessage('');
    };

    const handleMarkAttendance = async () => {
        if (!scannedStudent) return;
        
        setStatus('PROCESSING');
        setMessage('Marking attendance...');

        try {
            if (scannedStudent.attended) {
                throw new Error(`Already Scanned: ${scannedStudent.name}`);
            }

            const regRef = doc(db, `events/${eventId}/registrations/${scannedStudent.uid}`);

            const { writeBatch, increment } = await import('firebase/firestore');
            const batch = writeBatch(db);
            batch.update(regRef, {
                attended: true,
                attendedAt: Date.now()
            });
            batch.update(doc(db, 'events', eventId), {
                attendeeCount: increment(1)
            });

            // Update UserProfile array
            const userProfileRef = doc(db, 'users', scannedStudent.uid);
            const userProfileSnap = await getDoc(userProfileRef);
            if (userProfileSnap.exists()) {
                const userData = userProfileSnap.data();
                
                // Get event info to save
                const eventSnap = await getDoc(doc(db, 'events', eventId));
                const eventData = eventSnap.exists() ? eventSnap.data() : null;
                
                let updatedEvents = userData.registeredEvents || [];
                const existingIndex = updatedEvents.findIndex((e: any) => e.id === eventId);
                
                if (existingIndex >= 0) {
                    updatedEvents[existingIndex].attended = true;
                } else {
                    updatedEvents.push({
                        id: eventId,
                        title: eventData?.title || 'Unknown Event',
                        posterURL: eventData?.posterURL || '',
                        attended: true
                    });
                }
                batch.update(userProfileRef, { registeredEvents: updatedEvents });
            }
            await batch.commit();

            setStatus('SUCCESS');
            setMessage(`Verified & Marked: ${scannedStudent.name}`);
            
            // Close modal & reset
            setScannedStudent(null);
            setScanning(true);

            setTimeout(() => {
                setStatus('IDLE');
                setMessage('');
                setLastScanned(''); 
            }, 3000);

        } catch (e: any) {
            console.error(e);
            setStatus('ERROR');
            setMessage(e.message);
            setScannedStudent(null);
            setScanning(true);
            setTimeout(() => { setStatus('IDLE'); setMessage(''); setLastScanned(''); }, 3000);
        }
    };

    const confirmManualAttendance = async () => {
        if (!manualEmail) return;
        setStatus('PROCESSING');
        setMessage('Fetching registration...');
        try {
            const q = query(collection(db, `events/${eventId}/registrations`), where('userEmail', '==', manualEmail));
            const snaps = await getDocs(q);
            if (snaps.empty) throw new Error("No registration found for this email.");
            
            const docSnap = snaps.docs[0];
            const data = docSnap.data();
            
            setScannedStudent({
                uid: docSnap.id,
                name: data.userName || "Student",
                email: data.userEmail || "",
                attended: !!data.attended
            });
            
            setManualEmail('');
            setScanning(false);
            setStatus('IDLE');
            setMessage('');
            
        } catch (e: any) {
            setStatus('ERROR');
            setMessage(e.message);
            setTimeout(() => { setStatus('IDLE'); setMessage(''); }, 3000);
        }
    };

    return (
        <div className="scan-page" style={{ minHeight: '100vh', backgroundColor: '#000', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />
            <div className="scan-shell" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 0' }}>
                {/* Back button */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>
            </div>
            
            <div className="scan-content" style={{ padding: '0 20px 40px', maxWidth: '600px', margin: '0 auto' }}>
                <h1 className="scan-title" style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>Attendance Scanner</h1>

                {/* Status Banner */}
                {message && !scannedStudent && (
                    <div style={{
                        padding: '16px',
                        borderRadius: '12px',
                        marginBottom: '20px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        backgroundColor: status === 'SUCCESS' ? '#22c55e' : status === 'ERROR' ? '#ef4444' : '#3b82f6'
                    }}>
                        {message}
                    </div>
                )}

                {/* Scanner View */}
                <div className="scan-box" style={{
                    borderRadius: '24px',
                    overflow: 'hidden',
                    border: '2px solid rgba(var(--fg-rgb),0.1)',
                    marginBottom: '30px',
                    position: 'relative',
                    background: '#111',
                    aspectRatio: '1/1'
                }}>
                    {scanning && (
                        <Scanner
                            onScan={(result) => result?.[0]?.rawValue && handleScan(result[0].rawValue)}
                            onError={(error) => console.log(error)}
                        />
                    )}
                    {scanning && (
                        <>
                            <div className="scan-mask" style={{ position: 'absolute', inset: 0, border: '50px solid rgba(0,0,0,0.5)', pointerEvents: 'none' }}></div>
                            <div className="scan-frame" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '200px', height: '200px', border: '2px solid #3b82f6', borderRadius: '12px', boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)' }}></div>
                        </>
                    )}
                    
                    {/* Confirmation Modal Overlay inside the scanner box */}
                    {!scanning && scannedStudent && (
                        <div className="scan-modal" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(8px)' }}>
                            <div className="scan-modal-card" style={{ width: '100%', background: '#18181b', borderRadius: '20px', padding: '24px', border: '1px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 800, marginBottom: '8px' }}>Student Details</div>
                                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>{scannedStudent.name}</h2>
                                <p style={{ opacity: 0.7, marginBottom: '16px', fontSize: '0.9rem' }}>{scannedStudent.email}</p>
                                
                                {scannedStudent.attended ? (
                                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 700, textAlign: 'center', marginBottom: '20px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                                        This student has already attended!
                                    </div>
                                ) : (
                                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', fontWeight: 700, textAlign: 'center', marginBottom: '20px', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                                        Ticket is valid.
                                    </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <button 
                                        onClick={handleReject}
                                        style={{ padding: '14px', borderRadius: '12px', border: '1px solid rgba(var(--fg-rgb),0.1)', background: 'transparent', color: 'var(--fg)', fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        Reject
                                    </button>
                                    <button 
                                        onClick={handleMarkAttendance}
                                        disabled={scannedStudent.attended || status === 'PROCESSING'}
                                        style={{ padding: '14px', borderRadius: '12px', border: 'none', background: scannedStudent.attended ? 'var(--border)' : '#3b82f6', color: 'var(--fg)', fontWeight: 700, cursor: scannedStudent.attended ? 'not-allowed' : 'pointer', opacity: status === 'PROCESSING' ? 0.7 : 1 }}
                                    >
                                        {status === 'PROCESSING' ? 'Processing...' : 'Mark'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Manual Fallback */}
                <div style={{ background: '#111', padding: '24px', borderRadius: '20px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '12px' }}>
                        Manual Entry
                    </h3>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input
                            style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#000', color: 'var(--fg)' }}
                            placeholder="Student Email"
                            value={manualEmail}
                            onChange={(e) => setManualEmail(e.target.value)}
                        />
                        <button
                            onClick={confirmManualAttendance}
                            disabled={status === 'PROCESSING'}
                            style={{ padding: '0 20px', background: status === 'SUCCESS' ? '#22c55e' : '#3b82f6', color: 'var(--fg)', borderRadius: '8px', fontWeight: 'bold' }}
                        >
                            Fetch
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}

