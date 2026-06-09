'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Registration } from '@/types';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useModal } from '@/components/ui/ModalProvider';
import { useRouter } from 'next/navigation';
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    AreaChart, Area
} from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#eab308', '#3b82f6'];

export default function AnalyticsPage({ params }: { params: Promise<{ eventId: string }> }) {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();
    const [event, setEvent] = useState<Event | null>(null);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [demographicsMode, setDemographicsMode] = useState<'college' | 'branch'>('college');
    const [userRole, setUserRole] = useState<string>('');

    useEffect(() => {
        params.then(p => {
            const fetchData = async () => {
                if (user) {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists()) {
                        setUserRole(userDoc.data().role);
                    }
                }

                try {
                    // Fetch Event
                    const eventSnap = await getDoc(doc(db, 'events', p.eventId));
                    if (eventSnap.exists()) {
                        setEvent({ id: eventSnap.id, ...eventSnap.data() } as Event);
                    }

                    // Fetch Registrations
                    const regRef = collection(db, `events/${p.eventId}/registrations`);
                    const regSnap = await getDocs(regRef);
                    let regs = regSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Registration[];
                    
                    // Fetch UserProfiles to ensure we have up-to-date branch & college data
                    if (regs.length > 0) {
                        const { documentId, query, where } = await import('firebase/firestore');
                        const userIds = regs.map(r => r.userId).filter(Boolean);
                        
                        // Firestore 'in' query supports max 30 items. We split into chunks.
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
                        
                        // Merge the up-to-date user data into registrations
                        regs = regs.map(r => {
                            const userProfile = usersMap[r.userId];
                            if (userProfile) {
                                return {
                                    ...r,
                                    userBranch: userProfile.branch || r.userBranch || '',
                                    userCollegeId: userProfile.homeCollegeId || r.userCollegeId || ''
                                };
                            }
                            return r;
                        });
                    }

                    setRegistrations(regs);

                } catch (e) {
                    console.error("Error fetching analytics data", e);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        });
    }, [params, user]);

    if (loading) return <div className="min-h-screen flex items-center justify-center text-white">Loading Analytics...</div>;
    if (!event) return <div className="min-h-screen flex items-center justify-center text-white">Event not found</div>;

    // --- Metrics Calculation ---
    const totalRegistrations = registrations.length;
    const attendedCount = registrations.filter(r => r.attended).length;
    const conversionRate = totalRegistrations > 0 ? ((attendedCount / totalRegistrations) * 100).toFixed(1) : 0;

    const handleExport = () => {
        if (registrations.length === 0) {
            showAlert({ title: "No Data", message: "No attendees to export.", type: "warning" });
            return;
        }

        // 1. Define Headers
        const headers = ["Name", "Email", "Registered At", "Status", "College", "Branch"];

        // 2. Generate Rows
        const rows = registrations.map(a => {
            const name = (a.userName || "").replace(/"/g, '""');
            const email = (a.userEmail || "").replace(/"/g, '""');
            const date = new Date(a.registeredAt).toLocaleString().replace(/"/g, '""');
            const status = (a.attended ? 'Attended' : 'Registered');
            const college = (a.userCollegeId || "").replace(/"/g, '""');
            const branch = (a.userBranch || "").replace(/"/g, '""');

            return `"${name}","${email}","${date}","${status}","${college}","${branch}"`;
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

    // --- Chart Data Preparation ---

    // 1. Attendance Pie Chart
    const attendanceData = [
        { name: 'Attended', value: attendedCount },
        { name: event.eventStatus === 'COMPLETED' ? 'Missed' : 'Registered', value: totalRegistrations - attendedCount },
    ];

    // 2. Demographics (Toggled)
    const demographicsMap: Record<string, number> = {};

    registrations.forEach(r => {
        let key = 'Not Specified';
        if (demographicsMode === 'college') {
            key = r.userCollegeId || (r.userEmail.endsWith('cmrit.ac.in') ? 'CMRIT' : 'Other College');
        } else {
            key = r.userBranch ? r.userBranch.toUpperCase() : 'Not Specified';
        }
        demographicsMap[key] = (demographicsMap[key] || 0) + 1;
    });

    const demographicsData = Object.entries(demographicsMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10); // Top 10

    // 3. Dynamic Registration Velocity & Trend
    let trendData: { date: string; count: number; ts: number }[] = [];
    if (registrations.length > 0) {
        const sortedRegs = [...registrations].sort((a, b) => new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime());
        const firstTs = new Date(sortedRegs[0].registeredAt).getTime();
        const lastTs = new Date(sortedRegs[sortedRegs.length - 1].registeredAt).getTime();
        const spanMs = lastTs - firstTs;
        const spanHours = spanMs / (1000 * 60 * 60);

        let bucketSizeMs = 24 * 60 * 60 * 1000; // Default 1 day
        if (spanHours <= 2) {
            bucketSizeMs = 60 * 1000; // 1 minute
        } else if (spanHours <= 48) {
            bucketSizeMs = 60 * 60 * 1000; // 1 hour
        }

        // Align start timestamp to bucket boundary
        const startBucket = Math.floor(firstTs / bucketSizeMs) * bucketSizeMs;
        const endBucket = Math.floor(lastTs / bucketSizeMs) * bucketSizeMs;

        const buckets: Record<number, number> = {};
        for (let t = startBucket; t <= endBucket; t += bucketSizeMs) {
            buckets[t] = 0;
        }

        sortedRegs.forEach(r => {
            const rTs = new Date(r.registeredAt).getTime();
            const bTs = Math.floor(rTs / bucketSizeMs) * bucketSizeMs;
            if (buckets[bTs] !== undefined) {
                buckets[bTs]++;
            }
        });

        let cumulativeCount = 0;
        trendData = Object.keys(buckets).map(Number).sort((a, b) => a - b).map(ts => {
            cumulativeCount += buckets[ts];
            const d = new Date(ts);
            let label = '';
            if (bucketSizeMs === 60 * 1000) {
                label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            } else if (bucketSizeMs === 60 * 60 * 1000) {
                label = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
            } else {
                label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            }
            return { date: label, count: cumulativeCount, ts };
        });
    }

    // 4. Real-time Check-in Flow (Dynamic buckets)
    let checkinData: { time: string; count: number; ts: number }[] = [];
    const attendedRegs = registrations.filter(r => r.attended && r.attendedAt);
    
    if (attendedRegs.length > 0) {
        const sortedAttended = [...attendedRegs].sort((a, b) => new Date(a.attendedAt!).getTime() - new Date(b.attendedAt!).getTime());
        const firstTs = new Date(sortedAttended[0].attendedAt!).getTime();
        const lastTs = new Date(sortedAttended[sortedAttended.length - 1].attendedAt!).getTime();
        const spanMs = lastTs - firstTs;
        const spanHours = spanMs / (1000 * 60 * 60);

        let bucketSizeMs = 15 * 60 * 1000; // Default 15 mins
        if (spanHours <= 0.5) {
            bucketSizeMs = 1 * 60 * 1000; // 1 min bucket
        } else if (spanHours <= 2) {
            bucketSizeMs = 5 * 60 * 1000; // 5 min buckets
        } else if (spanHours <= 12) {
            bucketSizeMs = 15 * 60 * 1000; // 15 min buckets
        } else if (spanHours <= 48) {
            bucketSizeMs = 60 * 60 * 1000; // 1 hour buckets
        } else {
            bucketSizeMs = 24 * 60 * 60 * 1000; // 1 day buckets
        }

        const startBucket = Math.floor(firstTs / bucketSizeMs) * bucketSizeMs;
        const endBucket = Math.floor(lastTs / bucketSizeMs) * bucketSizeMs;

        const buckets: Record<number, number> = {};
        for (let t = startBucket; t <= endBucket; t += bucketSizeMs) {
            buckets[t] = 0; // Pre-fill to avoid gaps in the chart
        }

        sortedAttended.forEach(r => {
            const rTs = new Date(r.attendedAt!).getTime();
            const bTs = Math.floor(rTs / bucketSizeMs) * bucketSizeMs;
            if (buckets[bTs] !== undefined) {
                buckets[bTs]++;
            }
        });

        checkinData = Object.keys(buckets).map(Number).sort((a, b) => a - b).map(ts => {
            const d = new Date(ts);
            let label = '';
            if (bucketSizeMs < 60 * 60 * 1000) {
                label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            } else if (bucketSizeMs === 60 * 60 * 1000) {
                label = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
            } else {
                label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            }
            return { time: label, count: buckets[ts], ts };
        });
    }


    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', paddingTop: '40px', paddingBottom: '80px' }}>

                {/* Back button */}
                <button onClick={() => router.back()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', cursor: 'pointer', marginBottom: '24px', transition: 'all 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.05)'; e.currentTarget.style.transform = 'scale(1)'; }} title="Go Back">
                    ←
                </button>

                {/* Header */}
                <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: '1.2' }}>
                            Analytics: <span style={{ color: '#3b82f6' }}>{event.title}</span>
                        </h1>
                        <p style={{ opacity: 0.6 }}>Insights and performance metrics for your event.</p>
                    </div>
                    {event.attendeesExported && userRole !== 'club_member' && (
                        <button
                            onClick={handleExport}
                            style={{ padding: '12px 24px', background: '#22c55e', color: '#000', fontWeight: 'bold', borderRadius: '12px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)' }}
                        >
                            <span>📥</span> Download Attendance CSV
                        </button>
                    )}
                </div>

                {/* KPI Cards */}
                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                    <MetricCard title="Total Registrations" value={totalRegistrations} icon="📝" />
                    <MetricCard title="Actual Attendees" value={attendedCount} icon="👥" color="#10b981" />
                    <MetricCard title="Conversion Rate" value={`${conversionRate}%`} icon="📈" color="#eab308" />
                    {event.feedbackCount > 0 && (
                        <MetricCard title="Average Rating" value={`${event.averageRating} / 5`} icon="⭐" color="#f59e0b" />
                    )}
                </div>

                {/* Charts Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                    {/* Registration Trend (Row 1) */}
                    <ChartCard title="Registration Velocity & Timeline" fullWidth>
                        <ResponsiveContainer width="100%" height={320}>
                            <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(var(--fg-rgb),0.05)" vertical={false} />
                                <XAxis dataKey="date" stroke="rgba(var(--fg-rgb),0.5)" fontSize={12} tickMargin={10} axisLine={false} tickLine={false} />
                                <YAxis stroke="rgba(var(--fg-rgb),0.5)" fontSize={12} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} 
                                />
                                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" activeDot={{ r: 6, strokeWidth: 0, fill: '#60a5fa' }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    {/* Row 2: Demographics and Attendance */}
                    <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                        {/* Demographics */}
                        <ChartCard 
                            title="Demographics"
                            action={
                                <div style={{ display: 'flex', background: 'rgba(var(--fg-rgb),0.05)', borderRadius: '8px', padding: '4px' }}>
                                    <button 
                                        onClick={() => setDemographicsMode('college')}
                                        style={{ padding: '4px 12px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', background: demographicsMode === 'college' ? '#3b82f6' : 'transparent', color: 'var(--fg)', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                    >College</button>
                                    <button 
                                        onClick={() => setDemographicsMode('branch')}
                                        style={{ padding: '4px 12px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', background: demographicsMode === 'branch' ? '#3b82f6' : 'transparent', color: 'var(--fg)', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                    >Branch</button>
                                </div>
                            }
                        >
                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart data={demographicsData} layout="vertical" margin={{ left: 0, right: 30, top: 10, bottom: 10 }}>
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#8b5cf6" />
                                            <stop offset="100%" stopColor="#c084fc" />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(var(--fg-rgb),0.05)" />
                                    <XAxis type="number" stroke="rgba(var(--fg-rgb),0.5)" fontSize={12} axisLine={false} tickLine={false} />
                                    <YAxis dataKey="name" type="category" width={120} stroke="rgba(var(--fg-rgb),0.7)" fontSize={13} fontWeight={500} axisLine={false} tickLine={false} />
                                    <Tooltip 
                                        cursor={{ fill: 'rgba(var(--fg-rgb),0.02)' }} 
                                        contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} 
                                    />
                                    <Bar dataKey="value" fill="url(#barGradient)" radius={[0, 8, 8, 0]} barSize={24} label={{ position: 'right', fill: 'rgba(var(--fg-rgb),0.7)', fontSize: 12, fontWeight: 600 }} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        {/* Attendance Chart */}
                        <ChartCard title="Attendance Composition">
                            <ResponsiveContainer width="100%" height={320}>
                                <PieChart>
                                    <Pie
                                        data={attendanceData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {attendanceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : (event?.eventStatus === 'COMPLETED' ? '#ef4444' : '#eab308')} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} 
                                        itemStyle={{ color: 'var(--fg)' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>

                    {/* Check-in Flow (Row 3) - Only show if there are attended users */}
                    {checkinData.length > 0 && (
                        <ChartCard title="Real-Time Check-in Flow" fullWidth>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={checkinData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(var(--fg-rgb),0.05)" vertical={false} />
                                    <XAxis dataKey="time" stroke="rgba(var(--fg-rgb),0.5)" fontSize={12} tickMargin={10} axisLine={false} tickLine={false} />
                                    <YAxis stroke="rgba(var(--fg-rgb),0.5)" fontSize={12} axisLine={false} tickLine={false} />
                                    <Tooltip 
                                        cursor={{ fill: 'rgba(var(--fg-rgb),0.02)' }}
                                        contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} 
                                    />
                                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}

                </div>
            </main>
        </div>
    );
}

function MetricCard({ title, value, icon, color = 'var(--fg)' }: { title: string, value: string | number, icon: string, color?: string }) {
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ color: 'rgba(var(--fg-rgb),0.6)', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase' }}>{title}</span>
                <span style={{ fontSize: '1.5rem', opacity: 0.8 }}>{icon}</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: color }}>{value}</div>
        </div>
    );
}

function ChartCard({ title, children, fullWidth = false, action }: { title: string, children: React.ReactNode, fullWidth?: boolean, action?: React.ReactNode }) {
    return (
        <div style={{
            background: 'var(--bg-card)',
            border: '1px solid rgba(var(--fg-rgb),0.1)',
            borderRadius: '24px',
            padding: '24px',
            gridColumn: fullWidth ? '1 / -1' : 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', paddingLeft: '8px', borderLeft: '4px solid #3b82f6', margin: 0 }}>{title}</h3>
                {action}
            </div>
            {children}
        </div>
    );
}
