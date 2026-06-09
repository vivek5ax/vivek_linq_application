'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

export default function CertificatesGallery() {
    const { user } = useAuth();
    const [certificates, setCertificates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchCertificates = async () => {
            try {
                const certsRef = collection(db, `users/${user.uid}/certificates`);
                const snap = await getDocs(certsRef);
                const certs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
                
                // Sort by issuedAt descending
                certs.sort((a, b) => {
                    const timeA = a.issuedAt || a.generatedAt || 0;
                    const timeB = b.issuedAt || b.generatedAt || 0;
                    return timeB - timeA;
                });
                
                setCertificates(certs);
            } catch (e) {
                console.error("Failed to fetch certificates", e);
            } finally {
                setLoading(false);
            }
        };

        fetchCertificates();
    }, [user]);

    if (loading) return (
        <div className="certificate-gallery-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)', color: 'var(--fg)' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <div className="certificate-gallery-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <main className="certificate-gallery-main" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 80px' }}>
                <div style={{ marginBottom: '60px' }}>
                    <h1 className="mobile-text-md" style={{ fontSize: '3rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '10px', background: 'linear-gradient(to right, #eab308, #d97706)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        My Certificates
                    </h1>
                    <p style={{ opacity: 0.75, fontSize: '1.1rem', maxWidth: '600px' }}>
                        A gallery of all the certificates you've earned from participating in events.
                    </p>
                </div>

                {certificates.length === 0 ? (
                    <div className="certificate-empty" style={{ textAlign: 'center', padding: '100px 20px', background: 'var(--bg-card)', borderRadius: '24px', border: '1px dashed var(--border)', boxShadow: '0 16px 32px rgba(0,0,0,0.12)' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🎓</div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '16px' }}>No certificates yet!</h2>
                        <p style={{ opacity: 0.6, maxWidth: '400px', margin: '0 auto 30px' }}>
                            You haven't earned any certificates yet. Register for events, attend them, and claim your certificates here!
                        </p>
                        <Link href="/dashboard" style={{ padding: '12px 32px', background: '#3b82f6', color: '#ffffff', borderRadius: '50px', fontWeight: 'bold', textDecoration: 'none' }}>
                            Explore Events
                        </Link>
                    </div>
                ) : (
                    <div className="mobile-grid-1 certificate-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
                        {certificates.map(cert => {
                            const title = cert.eventName || cert.eventTitle || 'Event';
                            const date = new Date(cert.issuedAt || cert.generatedAt || Date.now());
                            const college = cert.collegeName || 'Organizer';
                            
                            return (
                                <div key={cert.id} className="certificate-card" style={{
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '24px',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: '0 12px 30px rgba(0,0,0,0.12)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-6px)';
                                    e.currentTarget.style.boxShadow = '0 18px 38px rgba(0,0,0,0.18)';
                                    e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.45)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.12)';
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                }}>
                                    {/* Preview Graphic */}
                                    <div style={{ height: '180px', background: 'linear-gradient(135deg, var(--bg-card), color-mix(in srgb, var(--bg-card) 70%, #dbeafe))', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', borderBottom: '1px solid var(--border)' }}>
                                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '6px', background: '#3b82f6' }}></div>
                                        <div style={{ textAlign: 'center', color: 'var(--fg)', width: '100%', border: '4px solid var(--border)', padding: '16px', borderRadius: '12px', background: 'var(--bg-card)' }}>
                                            <div style={{ fontSize: '0.6rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--fg-muted)', letterSpacing: '2px', marginBottom: '4px' }}>Certificate of Participation</div>
                                            <div style={{ fontSize: '1rem', fontWeight: '900', color: '#3b82f6', marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.displayName || 'Participant'}</div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
                                        </div>
                                    </div>
                                    
                                    {/* Details */}
                                    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '12px', lineHeight: '1.4' }}>
                                            {title}
                                        </h3>
                                        <div className="certificate-meta-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', fontSize: '0.85rem', opacity: 0.75 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span>📅</span> {date.toLocaleDateString()}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span>🏫</span> {college}
                                            </div>
                                        </div>
                                        
                                        {/* Actions */}
                                        <div style={{ marginTop: 'auto' }}>
                                            <Link href={`/certificates/${cert.eventId}`} style={{ display: 'block', width: '100%', padding: '12px', background: 'rgba(59, 130, 246, 0.14)', color: '#3b82f6', borderRadius: '12px', textAlign: 'center', fontWeight: 'bold', textDecoration: 'none', border: '1px solid rgba(59, 130, 246, 0.22)', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.22)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.14)'}>
                                                View Certificate
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
