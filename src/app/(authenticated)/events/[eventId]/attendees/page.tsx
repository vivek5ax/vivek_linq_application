'use client';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { collection, getDocs, doc, getDoc, query, where, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useModal } from '@/components/ui/ModalProvider';

export default function AttendeeListPage({ params }: { params: Promise<{ eventId: string }> }) {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();
    const [eventId, setEventId] = useState('');
    const [attendees, setAttendees] = useState<any[]>([]);
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<string>('');

    useEffect(() => {
        params.then(p => {
            setEventId(p.eventId);
            const fetchAttendees = async () => {
                if (user) {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists()) {
                        setUserRole(userDoc.data().role);
                    }
                }

                const eventDoc = await getDoc(doc(db, 'events', p.eventId));
                if (eventDoc.exists()) {
                    setEvent(eventDoc.data());
                }

                const ref = collection(db, `events/${p.eventId}/registrations`);
                const snap = await getDocs(ref);
                let list = snap.docs.map(d => d.data());

                if (list.length > 0) {
                    const userIds = list.map(r => r.userId).filter(Boolean);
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

                    list = list.map(r => ({
                        ...r,
                        userRollNumber: usersMap[r.userId]?.rollNumber || 'N/A'
                    }));
                }

                setAttendees(list);
                setLoading(false);
            };
            fetchAttendees();
        });
    }, [params, user]);

    const handleExport = () => {
        if (attendees.length === 0) {
            showAlert({ title: "No Data", message: "No attendees to export.", type: "warning" });
            return;
        }

        // 1. Define Headers
        const headers = ["Roll Number", "Name", "Email", "College", "Registered At", "Status"];

        // 2. Generate Rows
        const rows = attendees.map(a => {
            // Escape quotes in data to prevent CSV breakage
            const name = (a.userName || "").replace(/"/g, '""');
            const email = (a.userEmail || "").replace(/"/g, '""');
            const college = (a.userCollegeId === 'Global_College' ? 'CMRIT' : (a.userCollegeId || 'Unknown')).replace(/"/g, '""');
            const date = new Date(a.registeredAt).toLocaleString().replace(/"/g, '""');
            const status = a.attended ? 'Attended' : (event?.eventStatus === 'COMPLETED' ? 'Missed' : 'Registered');

            // Wrap each field in quotes
            return `"${a.userRollNumber || "N/A"}","${name}","${email}","${college}","${date}","${status}"`;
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
        link.download = `attendees_list.csv`; // Simple, static name to avoid browser issues
        document.body.appendChild(link);
        link.click();

        // 6. Cleanup
        setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }, 100);
    };

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;

    return (
        <div className="attendees-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 0' }}>
                {/* Back button */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>
            </div>
            
            <main className="attendees-main" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px', paddingBottom: '80px' }}>

                <div className="attendees-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
                    <div>
                        <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold' }}>All Attendees</h1>
                    </div>

                    {userRole !== 'club_member' && (
                        <button
                            onClick={handleExport}
                            style={{ padding: '12px 24px', background: '#22c55e', color: '#000', fontWeight: 'bold', borderRadius: '12px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            <span>📥</span> Export to CSV
                        </button>
                    )}
                </div>

                <div className="attendees-table-shell" style={{ background: 'var(--bg-card)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '24px', overflow: 'hidden' }}>
                    <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(var(--fg-rgb),0.1)', background: 'rgba(var(--fg-rgb),0.02)' }}>
                                <th style={{ padding: '16px 20px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7, fontWeight: '600' }}>Roll Number</th>
                                <th style={{ padding: '16px 20px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7, fontWeight: '600' }}>Name</th>
                                <th style={{ padding: '20px', fontSize: '0.85rem', textTransform: 'uppercase', color: 'rgba(var(--fg-rgb),0.5)' }}>Email</th>
                                <th style={{ padding: '20px', fontSize: '0.85rem', textTransform: 'uppercase', color: 'rgba(var(--fg-rgb),0.5)' }}>College</th>
                                <th style={{ padding: '20px', fontSize: '0.85rem', textTransform: 'uppercase', color: 'rgba(var(--fg-rgb),0.5)' }}>Registered At</th>
                                <th style={{ padding: '20px', fontSize: '0.85rem', textTransform: 'uppercase', color: 'rgba(var(--fg-rgb),0.5)' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendees.map((a, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                    <td data-label="Roll Number" style={{ padding: '20px', fontWeight: '500' }}>{a.userRollNumber || 'N/A'}</td>
                                    <td data-label="Name" style={{ padding: '20px', fontWeight: 'bold' }}>{a.userName}</td>
                                    <td data-label="Email" style={{ padding: '20px', opacity: 0.7, fontFamily: 'monospace' }}>{a.userEmail}</td>
                                    <td data-label="College" style={{ padding: '20px', opacity: 0.7 }}>{a.userCollegeId === 'Global_College' ? 'CMRIT' : (a.userCollegeId || 'Unknown')}</td>
                                    <td data-label="Registered At" style={{ padding: '20px', opacity: 0.5, fontSize: '0.9rem' }}>{new Date(a.registeredAt).toLocaleString()}</td>
                                    <td data-label="Status" style={{ padding: '20px' }}>
                                        {a.attended ? (
                                            <span style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                                Attended
                                            </span>
                                        ) : event?.eventStatus === 'COMPLETED' ? (
                                            <span style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                                Missed
                                            </span>
                                        ) : (
                                            <span style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(234, 179, 8, 0.2)', color: '#facc15', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                                Registered
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {attendees.length === 0 && (
                        <div className="mobile-padding" style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>No attendees yet.</div>
                    )}
                </div>
            </main>
        </div>
    );
}
