'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile, Certificate, Club, Event } from '@/types';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import Navbar from '@/components/Navbar';

export default function ProfilePage() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    // Edit States
    const [editBio, setEditBio] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editBranch, setEditBranch] = useState('');
    const [editRollNumber, setEditRollNumber] = useState('');
    const [editHomeCollegeId, setEditHomeCollegeId] = useState('');
    const [editInterests, setEditInterests] = useState<string[]>([]);
    
    // For Club Admins & Members
    const [clubEvents, setClubEvents] = useState<any[]>([]);
    
    // For Students
    const [attendedEvents, setAttendedEvents] = useState<any[]>([]);
    const [newInterest, setNewInterest] = useState('');

    useEffect(() => {
        if (!user) return;
        const fetchProfile = async () => {
            try {
                const ref = doc(db, 'users', user.uid);
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    const data = snap.data() as UserProfile;
                    setProfile(data);
                    // Init edit states
                    setEditPhone(data.phone || '');
                    setEditBranch(data.branch || '');
                    setEditRollNumber(data.rollNumber || '');
                    setEditHomeCollegeId(data.homeCollegeId || '');
                    setEditInterests(data.interests || []);

                    if ((data.role === 'club_admin' || data.role === 'club_member') && data.clubId) {
                        const q = query(collection(db, 'events'), where('clubId', '==', data.clubId));
                        const eventsSnap = await getDocs(q);
                        const fetchedEvents = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                        setClubEvents(fetchedEvents);
                    }

                    if (data.role === 'student') {
                        const certsSnap = await getDocs(collection(db, `users/${user.uid}/certificates`));
                        
                        const attendedMap = new Map();
                        // 1. From recently fixed robust scanning
                        (data.registeredEvents || []).filter(e => e.attended).forEach(e => {
                            attendedMap.set(e.id, { id: e.id, title: e.title, posterURL: e.posterURL });
                        });

                        // 2. From certificates (retroactive coverage for past scans)
                        certsSnap.docs.forEach(d => {
                            const cert = d.data();
                            if (!attendedMap.has(cert.eventId)) {
                                attendedMap.set(cert.eventId, { id: cert.eventId, title: cert.eventName, posterURL: '' });
                            }
                        });

                        setAttendedEvents(Array.from(attendedMap.values()));
                    }
                }

            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        try {
            const ref = doc(db, 'users', user.uid);
            await updateDoc(ref, {
                bio: editBio,
                phone: editPhone,
                branch: editBranch,
                rollNumber: editRollNumber,
                homeCollegeId: editHomeCollegeId,
                interests: editInterests
            });
            setProfile((prev) => prev ? ({ ...prev, bio: editBio, phone: editPhone, branch: editBranch, rollNumber: editRollNumber, homeCollegeId: editHomeCollegeId, interests: editInterests }) : null);
            setIsEditing(false);
        } catch (e) {
            console.error("Error updating profile", e);
        }
    };

    const addInterest = () => {
        if (newInterest && !editInterests.includes(newInterest)) {
            setEditInterests([...editInterests, newInterest]);
            setNewInterest('');
        }
    };

    const removeInterest = (item: string) => {
        setEditInterests(editInterests.filter(i => i !== item));
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>Loading Profile...</div>;
    if (!user || !profile) return <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>Profile not found.</div>;

    const isStudent = profile.role === 'student';

    return (
        <div className="profile-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />

            <main className="profile-main" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px', paddingTop: '100px', paddingBottom: '80px' }}>
                
                {/* Hero Header */}
                <div style={{ position: 'relative', borderRadius: '32px', background: 'var(--bg-card)', border: '1px solid rgba(var(--fg-rgb),0.1)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', marginBottom: '40px' }}>
                    {/* Gradient Banner */}
                    <div className="profile-banner" style={{ height: '200px', background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)', opacity: 0.8, position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(var(--fg-rgb),0.1) 0%, transparent 50%)' }}></div>
                    </div>

                    <div className="profile-info-padding" style={{ padding: '0 40px 40px 40px', position: 'relative' }}>
                        {/* Avatar */}
                        <div className="profile-avatar-container" style={{
                            position: 'absolute', top: '-60px', left: '40px', 
                            width: '120px', height: '120px', borderRadius: '50%', 
                            background: 'var(--bg)', border: '4px solid var(--bg-card)', 
                            boxShadow: '0 8px 20px rgba(0,0,0,0.5)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
                        }}>
                            {user.photoURL ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
                            ) : (
                                <span style={{ fontSize: '3rem' }}>👤</span>
                            )}
                        </div>

                        {/* Top Info & Actions */}
                        <div className="profile-header-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginLeft: '140px', paddingTop: '20px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.2rem', fontWeight: '900', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>{profile.displayName}</h1>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
                                    <span style={{ padding: '6px 16px', background: 'rgba(59,130,246,0.15)', color: '#93c5fd', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', border: '1px solid rgba(59,130,246,0.3)' }}>
                                        {profile.role?.replace('_', ' ')}
                                    </span>
                                    <span style={{ opacity: 0.8, fontSize: '0.95rem' }}>at <strong style={{ color: 'var(--fg)' }}>{profile.homeCollegeId}</strong></span>
                                </div>
                            </div>
                            
                            {!isEditing && (
                                <button 
                                    onClick={() => setIsEditing(true)} 
                                    style={{ padding: '10px 24px', background: 'rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', borderRadius: '12px', border: '1px solid rgba(var(--fg-rgb),0.2)', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', backdropFilter: 'blur(10px)' }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.2)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(var(--fg-rgb),0.1)'}
                                >
                                    ✏️ Edit Profile
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                {isEditing ? (
                    <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', borderRadius: '24px', padding: '40px', border: '1px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '24px', borderBottom: '1px solid rgba(var(--fg-rgb),0.1)', paddingBottom: '16px' }}>Edit Profile</h2>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>Bio</label>
                                <textarea
                                    className="input-fld"
                                    value={editBio}
                                    onChange={(e) => setEditBio(e.target.value)}
                                    style={{ minHeight: '120px', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '16px', borderRadius: '12px', width: '100%', fontSize: '1rem', resize: 'vertical' }}
                                    placeholder="Tell the community about yourself..."
                                />
                            </div>
                            
                            <div className="profile-edit-grid mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>Phone Number</label>
                                    <input
                                        className="input-fld"
                                        value={editPhone}
                                        onChange={(e) => setEditPhone(e.target.value)}
                                        style={{ background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '12px 16px', borderRadius: '12px', width: '100%' }}
                                        placeholder="+91 XXXXX XXXXX"
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>College Name</label>
                                    <input
                                        className="input-fld"
                                        value={editHomeCollegeId}
                                        onChange={(e) => setEditHomeCollegeId(e.target.value)}
                                        style={{ background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '12px 16px', borderRadius: '12px', width: '100%' }}
                                        placeholder="e.g. CMRIT"
                                    />
                                </div>
                                
                                {isStudent && (
                                    <>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>Branch / Department</label>
                                            <input
                                                className="input-fld"
                                                value={editBranch}
                                                onChange={(e) => setEditBranch(e.target.value)}
                                                style={{ background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '12px 16px', borderRadius: '12px', width: '100%' }}
                                                placeholder="e.g. CSE"
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>Roll Number</label>
                                            <input
                                                className="input-fld"
                                                value={editRollNumber}
                                                onChange={(e) => setEditRollNumber(e.target.value)}
                                                style={{ background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '12px 16px', borderRadius: '12px', width: '100%' }}
                                                placeholder="Roll Number"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'rgba(var(--fg-rgb),0.7)' }}>Interests & Skills</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                                    {editInterests.map(i => (
                                        <span key={i} style={{ padding: '6px 14px', background: 'rgba(139,92,246,0.2)', color: '#ddd6fe', borderRadius: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid rgba(139,92,246,0.3)' }}>
                                            {i} <button onClick={() => removeInterest(i)} style={{ background: 'none', border: 'none', color: 'var(--fg)', cursor: 'pointer', opacity: 0.6 }}>×</button>
                                        </span>
                                    ))}
                                </div>
                                <div className="profile-edit-actions" style={{ display: 'flex', gap: '12px' }}>
                                    <input
                                        className="input-fld"
                                        style={{ background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', padding: '12px 16px', borderRadius: '12px', flex: 1 }}
                                        value={newInterest}
                                        onChange={(e) => setNewInterest(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addInterest()}
                                        placeholder="Add a new interest (e.g. Machine Learning)..."
                                    />
                                    <button onClick={addInterest} style={{ padding: '0 24px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>Add</button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '16px', marginTop: '24px', borderTop: '1px solid rgba(var(--fg-rgb),0.1)', paddingTop: '24px' }}>
                                <button onClick={handleSave} style={{ padding: '14px 32px', background: '#22c55e', color: '#000', fontWeight: 'bold', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>Save Changes</button>
                                <button onClick={() => setIsEditing(false)} style={{ padding: '14px 32px', background: 'rgba(var(--fg-rgb),0.1)', color: 'var(--fg)', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) 1fr', gap: '32px', alignItems: 'start' }}>
                        
                        {/* Left Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                            {/* About Section */}
                            <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span>📝</span> About
                                </h3>
                                <p style={{ opacity: 0.85, lineHeight: '1.8', fontSize: '1.05rem', whiteSpace: 'pre-line', color: 'var(--fg)' }}>
                                    {profile.bio || "No bio added yet. Edit your profile to tell people about yourself!"}
                                </p>
                            </div>

                            {profile.role === 'student' && (
                                <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '24px', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span>🏆</span> Events Attended ({attendedEvents.length})
                                    </h3>
                                    {attendedEvents.length > 0 ? (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                                            {attendedEvents.map(evt => (
                                                <div key={evt.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center', textAlign: 'center', width: '80px' }}>
                                                    {evt.posterURL ? (
                                                        <div style={{ width: '70px', height: '70px', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(234,179,8,0.5)', boxShadow: '0 4px 12px rgba(234,179,8,0.2)' }}>
                                                            <img src={evt.posterURL} alt={evt.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
                                                        </div>
                                                    ) : (
                                                        <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(234,179,8,0.2), rgba(234,179,8,0.05))', border: '2px solid rgba(234,179,8,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', boxShadow: '0 4px 12px rgba(234,179,8,0.2)' }}>🏆</div>
                                                    )}
                                                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#fef08a', lineHeight: '1.2', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{evt.title}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--fg-muted)', fontSize: '1rem', background: 'rgba(var(--fg-rgb),0.02)', borderRadius: '16px', border: '1px dashed rgba(var(--fg-rgb),0.1)' }}>
                                            No events attended yet. Go scan some tickets!
                                        </div>
                                    )}
                                </div>
                            )}

                            {profile.role === 'college_admin' && (
                                <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '24px', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span>🏛️</span> Clubs Created ({(profile.createdClubs || []).length})
                                    </h3>
                                    {(profile.createdClubs || []).length > 0 ? (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px' }}>
                                            {(profile.createdClubs || []).map(club => (
                                                <div key={club.id} style={{ padding: '16px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center' }}>
                                                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', border: '2px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontSize: '1.5rem' }}>
                                                        {club.logoURL ? <img src={club.logoURL} alt={club.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" /> : '🏛️'}
                                                    </div>
                                                    <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--fg)', lineHeight: '1.3' }}>{club.name}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ padding: '30px', textAlign: 'center', background: 'rgba(var(--fg-rgb),0.02)', borderRadius: '16px', border: '1px dashed rgba(var(--fg-rgb),0.1)' }}>
                                            <p style={{ opacity: 0.5, margin: 0 }}>No clubs created yet.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {(profile.role === 'club_admin' || profile.role === 'club_member') && (
                                <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '24px', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span>📅</span> Events Conducted ({clubEvents.length})
                                    </h3>
                                    {clubEvents.length > 0 ? (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px' }}>
                                            {clubEvents.map(event => (
                                                <div key={event.id} style={{ padding: '16px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center' }}>
                                                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(168,85,247,0.1)', border: '2px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontSize: '1.5rem' }}>
                                                        {event.posterURL ? <img src={event.posterURL} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" /> : '📅'}
                                                    </div>
                                                    <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--fg)', lineHeight: '1.3' }}>{event.title}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ padding: '30px', textAlign: 'center', background: 'rgba(var(--fg-rgb),0.02)', borderRadius: '16px', border: '1px dashed rgba(var(--fg-rgb),0.1)' }}>
                                            <p style={{ opacity: 0.5, margin: 0 }}>No events conducted yet.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Right Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', position: 'sticky', top: '100px' }}>
                            {/* Contact Info */}
                            <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '24px', color: 'var(--fg)' }}>Contact Details</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📧</div>
                                        <div style={{ overflow: 'hidden' }}>
                                            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--fg-muted)', fontWeight: 'bold', marginBottom: '4px' }}>Email</div>
                                            <div style={{ color: 'var(--fg)', fontSize: '0.95rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{profile.email}</div>
                                        </div>
                                    </div>
                                    {profile.phone && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📞</div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--fg-muted)', fontWeight: 'bold', marginBottom: '4px' }}>Phone</div>
                                                <div style={{ color: 'var(--fg)', fontSize: '0.95rem' }}>{profile.phone}</div>
                                            </div>
                                        </div>
                                    )}
                                    {isStudent && (
                                        <>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🎓</div>
                                                <div>
                                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 'bold', marginBottom: '4px' }}>Branch</div>
                                                    <div style={{ color: 'var(--fg)', fontSize: '0.95rem' }}>{profile.branch || "Not set"}</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🆔</div>
                                                <div>
                                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#c084fc', fontWeight: 'bold', marginBottom: '4px' }}>Roll Number</div>
                                                    <div style={{ color: 'var(--fg)', fontSize: '0.95rem' }}>{profile.rollNumber || "Not set"}</div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Interests */}
                            <div className="mobile-compact-card" style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '20px', color: 'var(--fg)' }}>Interests & Skills</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                    {profile.interests && profile.interests.length > 0 ? profile.interests.map(tag => (
                                        <span key={tag} style={{ padding: '8px 16px', background: 'rgba(var(--fg-rgb),0.05)', borderRadius: '20px', fontSize: '0.9rem', color: 'var(--fg)', border: '1px solid rgba(var(--fg-rgb),0.1)' }}>
                                            {tag}
                                        </span>
                                    )) : (
                                        <div style={{ opacity: 0.5, fontSize: '0.95rem' }}>No interests added.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                )}
            </main>
        </div>
    );
}
