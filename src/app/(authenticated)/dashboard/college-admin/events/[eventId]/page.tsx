'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, getDocs, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Registration } from '@/types';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useModal } from '@/components/ui/ModalProvider';
import { use } from 'react';

export default function CollegeAdminEventAnalytics({ params }: { params: Promise<{ eventId: string }> }) {
    const { eventId } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();
    const [event, setEvent] = useState<Event | null>(null);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const eventDoc = await getDoc(doc(db, 'events', eventId));
                if (eventDoc.exists()) {
                    setEvent({ id: eventDoc.id, ...eventDoc.data() } as Event);
                } else {
                    router.back();
                    return;
                }

                const regsRef = collection(db, `events/${eventId}/registrations`);
                const regsSnap = await getDocs(regsRef);
                let regsList = regsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Registration[];
                
                // Fetch UserProfiles to ensure up-to-date branch & college data
                if (regsList.length > 0) {
                    const userIds = regsList.map(r => r.userId).filter(Boolean);
                    
                    const chunks = [];
                    for (let i = 0; i < userIds.length; i += 30) {
                        chunks.push(userIds.slice(i, i + 30));
                    }
                    
                    const usersMap: Record<string, any> = {};
                    for (const chunk of chunks) {
                        const q = query(collection(db, 'users'), where(documentId(), 'in', chunk));
                        const usersSnap = await getDocs(q);
                        usersSnap.docs.forEach(d => {
                            usersMap[d.id] = d.data();
                        });
                    }
                    
                    regsList = regsList.map(r => {
                        const userProfile = usersMap[r.userId];
                        if (userProfile) {
                            return {
                                ...r,
                                userBranch: userProfile.branch || r.userBranch || '',
                                userCollegeId: userProfile.homeCollegeId || r.userCollegeId || '',
                                userRollNumber: userProfile.rollNumber || 'N/A'
                            };
                        }
                        return r;
                    });
                }

                setRegistrations(regsList);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, eventId, router]);

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (!event) return null;

    const attendedCount = registrations.filter(r => r.attended).length;
    const missedCount = registrations.length - attendedCount;
    const attendancePercentage = registrations.length > 0 ? Math.round((attendedCount / registrations.length) * 100) : 0;

    const handleExport = () => {
        if (registrations.length === 0) {
            showAlert({ title: "No Data", message: "No attendees to export.", type: "warning" });
            return;
        }

        // 1. Define Headers
        const headers = ["Roll Number", "Name", "Email", "Registered At", "Status", "College", "Branch"];

        // 2. Generate Rows
        const rows = registrations.map(a => {
            const name = (a.userName || "").replace(/"/g, '""');
            const email = (a.userEmail || "").replace(/"/g, '""');
            const date = new Date(a.registeredAt).toLocaleString().replace(/"/g, '""');
            const status = a.attended ? 'Attended' : (event?.eventStatus === 'COMPLETED' ? 'Missed' : 'Registered');
            const college = (a.userCollegeId || "").replace(/"/g, '""');
            const branch = (a.userBranch || "").replace(/"/g, '""');
            const rollNumber = (a.userRollNumber || "N/A").replace(/"/g, '""');

            return `"${rollNumber}","${name}","${email}","${date}","${status}","${college}","${branch}"`;
        });

        // 3. Combine into CSV String
        const csvString = [headers.join(","), ...rows].join("\n");

        // 4. Create Blob with UTF-8 BOM
        const bom = new Uint8Array([0xEF, 0xBB, 0xBF]); // Critical for Excel
        const blob = new Blob([bom, csvString], { type: 'text/csv;charset=utf-8' });

        // 5. Trigger Download
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_attendance.csv`;
        document.body.appendChild(link);
        link.click();

        // 6. Cleanup
        setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }, 100);
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div className="mobile-padding" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>
                
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>

                <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <div style={{ display: 'inline-block', padding: '6px 12px', background: 'rgba(var(--fg-rgb),0.1)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>
                            {event.eventStatus}
                        </div>
                        <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '8px' }}>{event.title} Analytics</h1>
                        <p style={{ opacity: 0.6 }}>{new Date(event.startTime).toLocaleDateString()} • {event.venue}</p>
                    </div>
                    {event.attendeesExported && (
                        <button
                            onClick={handleExport}
                            style={{ padding: '12px 24px', background: '#22c55e', color: '#000', fontWeight: 'bold', borderRadius: '12px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)' }}
                        >
                            <span>📥</span> Download Attendance CSV
                        </button>
                    )}
                </div>

                {/* Charts Grid */}
                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                    
                    {/* Attendance Composition Pie Chart */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '24px', alignSelf: 'flex-start' }}>Attendance Composition</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={[
                                        { name: 'Attended', value: attendedCount },
                                        { name: event.eventStatus === 'COMPLETED' ? 'Missed' : 'Registered', value: registrations.length - attendedCount },
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {[0, 1].map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : (event.eventStatus === 'COMPLETED' ? '#ef4444' : '#eab308')} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} 
                                    itemStyle={{ color: 'var(--fg)' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Funnel Bar Chart */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '24px', padding: '32px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '32px' }}>Conversion Funnel</h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                    <span>Total Registered</span>
                                    <span>{registrations.length}</span>
                                </div>
                                <div style={{ height: '16px', background: 'rgba(var(--fg-rgb),0.1)', borderRadius: '8px', overflow: 'hidden' }}>
                                    <div style={{ width: '100%', height: '100%', background: '#3b82f6' }}></div>
                                </div>
                            </div>
                            
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                    <span>Actually Attended</span>
                                    <span style={{ color: '#10b981' }}>{attendedCount}</span>
                                </div>
                                <div style={{ height: '16px', background: 'rgba(var(--fg-rgb),0.1)', borderRadius: '8px', overflow: 'hidden' }}>
                                    <div style={{ width: registrations.length > 0 ? `${(attendedCount / registrations.length) * 100}%` : '0%', height: '100%', background: '#10b981', transition: 'width 1s ease-out' }}></div>
                                </div>
                            </div>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                    <span>Missed Event</span>
                                    <span style={{ color: '#ef4444' }}>{missedCount}</span>
                                </div>
                                <div style={{ height: '16px', background: 'rgba(var(--fg-rgb),0.1)', borderRadius: '8px', overflow: 'hidden' }}>
                                    <div style={{ width: registrations.length > 0 ? `${(missedCount / registrations.length) * 100}%` : '0%', height: '100%', background: '#ef4444', transition: 'width 1s ease-out' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>



                {/* Attendee List */}
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px' }}>Attendee List</h3>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    {registrations.length === 0 ? (
                        <div style={{ padding: '32px', textAlign: 'center', opacity: 0.6 }}>No attendees registered.</div>
                    ) : (
                        <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead style={{ background: 'rgba(var(--fg-rgb),0.05)', borderBottom: '1px solid var(--border)' }}>
                                <tr>
                                    <th style={{ padding: '16px 20px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7, fontWeight: '600' }}>Roll Number</th>
                            <th style={{ padding: '16px 20px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7, fontWeight: '600' }}>Name</th>
                                    <th style={{ padding: '16px', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>Email</th>
                                    <th style={{ padding: '16px', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>College</th>
                                    <th style={{ padding: '16px', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {registrations.sort((a, b) => Number(b.attended) - Number(a.attended)).map((reg, idx) => (
                                    <tr key={reg.id} style={{ borderBottom: '1px solid rgba(var(--fg-rgb),0.05)', background: 'rgba(var(--fg-rgb),0.01)' }}>
                                        <td data-label="Roll Number" style={{ padding: '20px', fontWeight: '500' }}>{reg.userRollNumber || 'N/A'}</td>
                                        <td data-label="Name" style={{ padding: '20px', fontWeight: 'bold' }}>{reg.userName}</td>
                                        <td data-label="Email" style={{ padding: '16px', opacity: 0.8 }}>{reg.userEmail}</td>
                                        <td data-label="College" style={{ padding: '16px', opacity: 0.8 }}>{reg.userCollegeId === 'Global_College' ? 'CMRIT' : (reg.userCollegeId || 'Unknown')}</td>
                                        <td data-label="Status" style={{ padding: '16px' }}>
                                            {reg.attended ? (
                                                <span style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.8rem', fontWeight: 'bold' }}>Attended</span>
                                            ) : event?.eventStatus === 'COMPLETED' ? (
                                                <span style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold' }}>Missed</span>
                                            ) : (
                                                <span style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', fontSize: '0.8rem', fontWeight: 'bold' }}>Registered</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

            </div>
        </div>
    );
}
