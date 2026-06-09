'use client';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useParams, useRouter } from 'next/navigation';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function CertificatePage() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const [eventId, setEventId] = useState<string>('');
    const [certificate, setCertificate] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        if (!params) return;
        setEventId(params.eventId as string);
    }, [params]);

    useEffect(() => {
        if (!user || !eventId) return;

        const fetchCert = async () => {
            try {
                const q = query(collection(db, `users/${user.uid}/certificates`), where('eventId', '==', eventId));
                const snap = await getDocs(q);
                if (!snap.empty) {
                    setCertificate({ id: snap.docs[0].id, ...snap.docs[0].data() });
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchCert();
    }, [user, eventId]);

    if (loading) return (
        <div className="certificate-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)', color: 'var(--fg)' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );
    
    if (!certificate) return (
        <div className="certificate-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📄</div>
            <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '16px' }}>Certificate Not Found</h1>
            <p style={{ opacity: 0.6, marginBottom: '32px' }}>Your certificate for this event might not be issued yet.</p>
            <button onClick={() => router.back()} style={{ padding: '12px 32px', background: '#3b82f6', color: '#ffffff', borderRadius: '50px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                Go Back
            </button>
        </div>
    );

    const title = certificate.eventName || certificate.eventTitle || 'Event';
    const date = new Date(certificate.issuedAt || certificate.generatedAt || Date.now());
    const student = certificate.studentName || user?.displayName || 'Participant';
    const college = certificate.collegeName || 'Event Organizer';

    const handleDownloadPDF = async () => {
        const element = document.getElementById('certificate-preview');
        if (!element) return;
        setDownloading(true);
        try {
            const canvas = await html2canvas(element, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
            const imgData = canvas.toDataURL('image/png');
            
            // Landscape orientation, A4 or similar aspect ratio. Since the ratio is 1.414/1, we'll use the canvas dimensions.
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`${title.replace(/[^a-z0-9]/gi, '_')}_Certificate.pdf`);
        } catch (error) {
            console.error("Error generating PDF", error);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="certificate-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 0' }}>
                {/* Back button */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem', boxShadow: '0 8px 20px rgba(0,0,0,0.12)' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.12)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'var(--glass-bg)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>
            </div>
            
            <main className="certificate-main" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px 80px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '8px', textAlign: 'center' }}>Your Certificate</h1>
                <p style={{ opacity: 0.75, marginBottom: '40px', textAlign: 'center' }}>Congratulations on successfully participating in {title}!</p>

                {/* Certificate Preview Card */}
                <div id="certificate-preview" className="certificate-preview" style={{
                    width: '100%',
                    aspectRatio: '1.414 / 1', // standard landscape certificate ratio
                    background: 'linear-gradient(135deg, #ffffff, #eef2ff)',
                    borderRadius: '20px',
                    padding: '40px',
                    color: '#0f172a',
                    boxShadow: '0 20px 50px rgba(15,23,42,0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    border: '8px solid #dbe4ff'
                }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '12px', background: '#3b82f6' }}></div>
                    
                    <h2 style={{ fontSize: '2rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '4px', color: '#1e293b', marginBottom: '10px' }}>Certificate of Participation</h2>
                    <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '30px' }}>This is proudly presented to</p>
                    
                    <h3 style={{ fontSize: '3rem', fontFamily: 'serif', fontStyle: 'italic', color: '#2563eb', marginBottom: '30px', borderBottom: '2px solid #dbe4ff', paddingBottom: '10px', minWidth: '60%' }}>
                        {student}
                    </h3>
                    
                    <p style={{ fontSize: '1.2rem', color: '#475569', maxWidth: '80%', lineHeight: '1.6' }}>
                        For successfully attending and participating in the event <strong>{title}</strong>.
                    </p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '80%', marginTop: 'auto', paddingTop: '40px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ borderBottom: '1px solid #94a3b8', paddingBottom: '4px', marginBottom: '4px', fontWeight: 'bold', color: '#0f172a' }}>
                                {date.toLocaleDateString()}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase' }}>Date Issued</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ borderBottom: '1px solid #94a3b8', paddingBottom: '4px', marginBottom: '4px', fontWeight: 'bold', color: '#0f172a' }}>
                                {college}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase' }}>Organizer</div>
                        </div>
                    </div>
                </div>

                <div className="certificate-actions" style={{ marginTop: '40px' }}>
                    <button 
                        onClick={handleDownloadPDF}
                        disabled={downloading}
                        style={{ padding: '16px 40px', background: 'linear-gradient(135deg, #eab308, #d97706)', color: '#ffffff', borderRadius: '50px', fontSize: '1.2rem', fontWeight: 'bold', border: 'none', cursor: downloading ? 'not-allowed' : 'pointer', boxShadow: '0 10px 25px rgba(234,179,8,0.4)', display: 'flex', alignItems: 'center', gap: '12px', transition: 'transform 0.2s', opacity: downloading ? 0.7 : 1 }}
                        onMouseEnter={e => !downloading && (e.currentTarget.style.transform = 'translateY(-4px)')}
                        onMouseLeave={e => !downloading && (e.currentTarget.style.transform = 'translateY(0)')}
                    >
                        {downloading ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '20px', height: '20px', border: '3px solid #ffffff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                Generating...
                            </span>
                        ) : (
                            <>
                                <span style={{ fontSize: '1.4rem' }}>📥</span> Download PDF
                            </>
                        )}
                    </button>
                </div>

            </main>
        </div>
    );
}
