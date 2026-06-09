'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState, use } from 'react';
import { doc, getDoc, collection, getDocs, query, where, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Club, Registration } from '@/types';
import { useRouter, useParams } from 'next/navigation';
import { useModal } from '@/components/ui/ModalProvider';

export default function InterCollegeEventDetails({ params }: { params: Promise<{ eventId: string }> }) {
    const { eventId: paramEventId } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();
    const [event, setEvent] = useState<Event | null>(null);
    const [club, setClub] = useState<Club | null>(null);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [viewerCollegeId, setViewerCollegeId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    setViewerCollegeId(userDoc.data().homeCollegeId || null);
                }

                const eventDoc = await getDoc(doc(db, 'events', paramEventId));
                if (eventDoc.exists()) {
                    const eData = { id: eventDoc.id, ...eventDoc.data() } as Event;
                    setEvent(eData);

                    const cDoc = await getDoc(doc(db, 'clubs', eData.clubId));
                    if (cDoc.exists()) {
                        setClub({ id: cDoc.id, ...cDoc.data() } as Club);
                    }

                    // Fetch registrations to compute your students stats
                    const regsRef = collection(db, `events/${eData.id}/registrations`);
                    const regsSnap = await getDocs(regsRef);
                    setRegistrations(regsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Registration[]);
                } else {
                    router.back();
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, paramEventId, router]);

    const handleDownloadCSV = async () => {
        if (!event || registrations.length === 0 || !viewerCollegeId) return;

        setLoading(true);
        try {
            const myStudents = registrations.filter(r => r.userCollegeId === viewerCollegeId);
            
            // Sort: Attended first, Missed bottom
            const sorted = myStudents.sort((a, b) => Number(b.attended) - Number(a.attended));

            // Fetch roll numbers
            const userIds = sorted.map(r => r.userId);
            const rollNumberMap: Record<string, string> = {};
            
            // We fetch in chunks of 10 to avoid huge requests or 'in' clause limits
            for (let i = 0; i < userIds.length; i += 10) {
                const chunk = userIds.slice(i, i + 10);
                const q = query(collection(db, 'users'), where(documentId(), 'in', chunk));
                const snap = await getDocs(q);
                snap.docs.forEach(d => {
                    rollNumberMap[d.id] = d.data().rollNumber || 'N/A';
                });
            }

            // Generate True .xlsx using exceljs
            const ExcelJS = (await import('exceljs')).default;
            const { saveAs } = await import('file-saver');

            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet('Attendees');

            sheet.columns = [
                { header: 'Roll Number', key: 'roll', width: 20 },
                { header: 'Name', key: 'name', width: 25 },
                { header: 'Email', key: 'email', width: 35 },
                { header: 'College', key: 'college', width: 20 },
                { header: 'Status', key: 'status', width: 20 },
                { header: 'Registered At', key: 'date', width: 15 },
            ];

            // Style headers
            const headerRow = sheet.getRow(1);
            headerRow.eachCell((cell) => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF3B82F6' } // Blue
                };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                cell.border = {
                    top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }
                };
            });

            // Add Data
            sorted.forEach(r => {
                const roll = rollNumberMap[r.userId] || 'N/A';
                const name = r.userName;
                const email = r.userEmail;
                const college = r.userCollegeId === 'Global_College' ? 'CMRIT' : (r.userCollegeId || 'Unknown');
                const status = r.attended ? "ATTENDED" : "REGISTERED_ONLY";
                const date = new Date(r.registeredAt).toLocaleDateString();

                const row = sheet.addRow({ roll, name, email, college, status, date });

                // Style Roll Number Cell
                const rollCell = row.getCell('roll');
                if (r.attended) {
                    rollCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }; // Light green
                } else {
                    rollCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }; // Light red
                }
                
                // Add borders to all cells
                row.eachCell(c => {
                    c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                });
            });

            // Trigger Download
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Attendees.xlsx`);
        } catch (e) {
            console.error(e);
            showAlert({ title: "Export Failed", message: "Failed to export attendance list. Please try again.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (!event || !club) return null;

    const isExported = (event as any).attendeesExported;
    
    const myStudentsRegistrations = registrations.filter(r => r.userCollegeId === viewerCollegeId);
    const myStudentsRegisteredCount = myStudentsRegistrations.length;
    const myStudentsAttendedCount = myStudentsRegistrations.filter(r => r.attended).length;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>

                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '40px', alignItems: 'start' }}>
                    
                    {/* Main Content */}
                    <div>
                        <div style={{ display: 'inline-block', padding: '6px 12px', background: 'rgba(var(--fg-rgb),0.1)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '1px' }}>
                            GLOBAL EVENT
                        </div>
                        <h1 className="mobile-text-md" style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '8px' }}>{event.title}</h1>
                        {event.subject && <h2 style={{ fontSize: '1.4rem', fontWeight: '400', marginBottom: '16px', opacity: 0.8 }}>{event.subject}</h2>}
                        <p style={{ fontSize: '1.1rem', opacity: 0.7, lineHeight: '1.6', marginBottom: '32px' }}>
                            {event.description}
                        </p>

                        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Event Details</h3>
                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ fontSize: '1.5rem' }}>📅</div>
                                <div>
                                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Date & Time</div>
                                    <div style={{ opacity: 0.7 }}>{new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleString()}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ fontSize: '1.5rem' }}>📍</div>
                                <div>
                                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Venue</div>
                                    <div style={{ opacity: 0.7 }}>{event.venue}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Card */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px', padding: '32px', position: 'sticky', top: '40px' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#c084fc', fontWeight: 'bold', marginBottom: '16px', letterSpacing: '1px' }}>
                            Hosted By
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#222', overflow: 'hidden' }}>
                                {club.logoURL ? <img src={club.logoURL} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🏫</div>}
                            </div>
                            <div>
                                <h4 style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{club.name}</h4>
                                <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{club.collegeId === 'Global_College' ? 'CMRIT' : club.collegeId}</div>
                            </div>
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '24px 0' }} />

                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <span style={{ opacity: 0.7 }}>Total Registered</span>
                                <span style={{ fontWeight: 'bold' }}>{event.registrationCount || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ opacity: 0.7 }}>Actually Attended</span>
                                <span style={{ fontWeight: 'bold', color: '#10b981' }}>{event.attendeeCount || 0}</span>
                            </div>
                        </div>

                        {/* Your Students Stats */}
                        {viewerCollegeId && (
                            <>
                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#60a5fa', fontWeight: 'bold', marginBottom: '16px', letterSpacing: '1px' }}>
                                    Your Students Stats
                                </div>
                                <div style={{ marginBottom: '24px', background: 'rgba(59, 130, 246, 0.05)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ opacity: 0.8 }}>Registered</span>
                                        <span style={{ fontWeight: 'bold', color: '#93c5fd' }}>{myStudentsRegisteredCount}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ opacity: 0.8 }}>Attended</span>
                                        <span style={{ fontWeight: 'bold', color: '#34d399' }}>{myStudentsAttendedCount}</span>
                                    </div>
                                </div>
                            </>
                        )}

                        <button 
                            onClick={handleDownloadCSV}
                            disabled={!isExported}
                            style={{ 
                                width: '100%', 
                                padding: '16px', 
                                background: isExported ? '#10b981' : 'rgba(var(--fg-rgb),0.05)', 
                                color: isExported ? 'var(--fg)' : 'rgba(var(--fg-rgb),0.3)', 
                                borderRadius: '12px', 
                                fontWeight: 'bold', 
                                border: 'none', 
                                cursor: isExported ? 'pointer' : 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.2s'
                            }}
                        >
                            {isExported ? (
                                <><span>📊</span> Download Attendees (CSV)</>
                            ) : (
                                <><span>🔒</span> Export Pending from Host</>
                            )}
                        </button>
                        
                        {!isExported && (
                            <p style={{ fontSize: '0.75rem', opacity: 0.5, textAlign: 'center', marginTop: '12px' }}>
                                Download becomes available once the host Club Admin exports their list.
                            </p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
