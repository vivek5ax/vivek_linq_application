'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { fetchMyClub, createClub } from '@/lib/club-utils';
import { Club } from '@/types';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useModal } from '@/components/ui/ModalProvider';

export default function ManageClubPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert, showConfirm } = useModal();

    const [loading, setLoading] = useState(true);
    const [isNew, setIsNew] = useState(false);
    const [clubId, setClubId] = useState<string | null>(null);
    const [userRole, setUserRole] = useState<string>('club_admin');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        collegeId: '',
        logoURL: ''
    });

    const [members, setMembers] = useState<{ email: string; role: string; description: string; uid?: string; status?: string }[]>([]);

    useEffect(() => {
        if (!user) return;

        const fetchRoleAndClub = async () => {
            const snap = await getDoc(doc(db, 'users', user.uid));
            let role = 'club_admin';
            let profileClubId = undefined;
            if (snap.exists()) {
                const data = snap.data();
                role = data.role;
                profileClubId = data.clubId;
                setUserRole(role);
            }

            const c = await fetchMyClub(user.uid, profileClubId);
            if (c) {
                setFormData({
                    name: c.name,
                    description: c.description,
                    collegeId: c.collegeId,
                    logoURL: c.logoURL || ''
                });
                setMembers(c.members || []);
                setClubId(c.id);
                setIsNew(false);
            } else {
                setIsNew(true);
            }
            setLoading(false);
        };
        fetchRoleAndClub();
    }, [user]);

    const handleSubmit = async () => {
        if (!user) return;
        setLoading(true);

        try {
            if (isNew) {
                await createClub({
                    name: formData.name,
                    description: formData.description,
                    collegeId: formData.collegeId,
                    logoURL: formData.logoURL,
                    adminIds: [user.uid],
                    members
                } as any);
            } else if (clubId) {
                const ref = doc(db, 'clubs', clubId);
                await updateDoc(ref, {
                    name: formData.name,
                    description: formData.description,
                    logoURL: formData.logoURL,
                    members
                });
            }
            showAlert({ title: "Success", message: "Club details and members saved successfully.", type: "success" });
        } catch (e) {
            console.error(e);
            showAlert({ title: "Error", message: "Failed to save club details.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;
    if (loading && !isNew) return <div>Loading...</div>;

    return (
        <div className="club-manage-page" style={{ minHeight: '100vh', background: 'var(--background)', color: 'var(--fg)', paddingBottom: '80px' }}>
            <Navbar />
            <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 16px', marginTop: '32px' }} className="mobile-padding">
            <div className="glass-panel mobile-compact-card club-manage-shell" style={{ padding: '48px', width: '100%', maxWidth: '800px', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>

                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h1 className="mobile-text-md" style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '12px', background: 'linear-gradient(135deg, #60a5fa, #c084fc, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            {isNew ? 'Register Your Club' : 'Manage Your Club'}
                        </h1>
                        <p style={{ color: '#9ca3af', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
                            {isNew ? 'Fill in the details below to set up your club on the platform.' : 'Update your club\'s profile and manage your core team members seamlessly.'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {/* Core Details */}
                        <div className="mobile-compact-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--fg)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ color: '#60a5fa' }}>📝</span> Club Information
                            </h2>
                            <div className="club-info-grid mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Club Name</label>
                                    <input
                                        className="input-fld"
                                        style={{ padding: '12px 16px', fontSize: '1rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)' }}
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Tech Innovators Club"
                                        disabled={userRole !== 'club_admin'}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</label>
                                    <textarea
                                        className="input-fld"
                                        style={{ padding: '12px 16px', fontSize: '1rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)', minHeight: '120px' }}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="What is the mission and vision of your club?"
                                        disabled={userRole !== 'club_admin'}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>College Name/ID</label>
                                    <input
                                        className="input-fld"
                                        style={{ padding: '12px 16px', fontSize: '1rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)' }}
                                        value={formData.collegeId}
                                        onChange={(e) => setFormData({ ...formData, collegeId: e.target.value })}
                                        placeholder="e.g. IIT Delhi"
                                        disabled={!isNew || userRole !== 'club_admin'}
                                    />
                                    {(!isNew && userRole === 'club_admin') && <span style={{ fontSize: '0.65rem', color: '#6b7280', marginTop: '4px', display: 'block' }}>* College mapping is locked after registration.</span>}
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Logo URL (Optional)</label>
                                    <input
                                        className="input-fld"
                                        style={{ padding: '12px 16px', fontSize: '1rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.1)' }}
                                        value={formData.logoURL}
                                        onChange={(e) => setFormData({ ...formData, logoURL: e.target.value })}
                                        placeholder="https://..."
                                        disabled={userRole !== 'club_admin'}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Club Members Section */}
                        <div className="mobile-compact-card" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)' }}>
                            <div className="club-members-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                                <div>
                                    <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ color: '#c084fc' }}>👥</span> Core Team Members
                                    </h2>
                                    <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '4px' }}>Assign roles and manage access for your club's core team.</p>
                                </div>
                                {userRole === 'club_admin' && (
                                    <button
                                        onClick={() => setMembers([...members, { email: '', role: '', description: '', status: 'PENDING_SIGNUP' }])}
                                        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #2563eb, #4f46e5)', color: 'var(--fg)', padding: '10px 20px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 'bold', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}
                                    >
                                        <span style={{ fontSize: '1.2rem' }}>+</span> Add Member
                                    </button>
                                )}
                            </div>

                            <div className="club-members-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {members.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '40px', border: '1px dashed rgba(var(--fg-rgb),0.1)', borderRadius: '12px', background: 'rgba(var(--fg-rgb),0.01)' }}>
                                        <span style={{ fontSize: '2.5rem', opacity: 0.5, display: 'block', marginBottom: '12px' }}>👻</span>
                                        <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>No team members assigned yet.</p>
                                    </div>
                                ) : (
                                    members.map((m, index) => (
                                        <div key={index} className="mobile-compact-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px', background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.08)', borderRadius: '16px', position: 'relative' }}>
                                            {/* Header & Status */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(var(--fg-rgb),0.05)', paddingBottom: '16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #374151, #111827)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #4b5563', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)' }}>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#d1d5db' }}>{index + 1}</span>
                                                    </div>
                                                    {!m.uid || m.status === 'PENDING_SIGNUP' ? (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.2)', color: '#fde047', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold' }}>
                                                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#facc15' }}></span> Pending Signup
                                                        </span>
                                                    ) : m.status === 'PENDING_APPROVAL' ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#93c5fd', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold' }}>
                                                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#60a5fa' }}></span> Pending Approval
                                                            </span>
                                                            {userRole === 'club_admin' && (
                                                                <button
                                                                    onClick={async () => {
                                                                        const newM = [...members];
                                                                        newM[index].status = 'APPROVED';
                                                                        setMembers(newM);
                                                                        if (clubId) {
                                                                            await updateDoc(doc(db, 'clubs', clubId), { members: newM });
                                                                            showAlert({ title: "Approved", message: "Member approved successfully.", type: "success" });
                                                                        }
                                                                    }}
                                                                    style={{ background: '#3b82f6', color: 'var(--fg)', border: 'none', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer' }}
                                                                >
                                                                    Approve
                                                                </button>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#86efac', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold' }}>
                                                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80' }}></span> Successful Signin
                                                        </span>
                                                    )}
                                                </div>
                                                {userRole === 'club_admin' && (
                                                    <button
                                                        onClick={() => {
                                                            showConfirm({
                                                                title: 'Delete Club Member?',
                                                                message: `Are you sure you want to completely remove ${members[index].email || 'this member'} from the database? This action is permanent and will instantly log them out.`,
                                                                type: 'warning',
                                                                confirmText: 'Yes, Delete',
                                                                cancelText: 'Cancel',
                                                                onConfirm: async () => {
                                                                    const memberToRemove = members[index];
                                                                    const newM = [...members];
                                                                    newM.splice(index, 1);
                                                                    setMembers(newM);
                                                                    
                                                                    if (memberToRemove.uid) {
                                                                        try {
                                                                            const { deleteDoc } = await import('firebase/firestore');
                                                                            await deleteDoc(doc(db, 'users', memberToRemove.uid));
                                                                            if (clubId) {
                                                                                await updateDoc(doc(db, 'clubs', clubId), { members: newM });
                                                                            }
                                                                            showAlert({ title: "Deleted", message: "Member successfully removed from the database.", type: "success" });
                                                                        } catch(e) {
                                                                            console.error('Failed to remove user completely', e);
                                                                            showAlert({ title: "Error", message: "Failed to delete user profile.", type: "error" });
                                                                        }
                                                                    }
                                                                }
                                                            });
                                                        }}
                                                        style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', cursor: 'pointer' }}
                                                        title="Remove Member"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>

                                            <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.7rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
                                                    <input
                                                        className="input-fld"
                                                        style={{ padding: '10px 14px', fontSize: '0.9rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.05)' }}
                                                        value={m.email}
                                                        placeholder="member@college.edu"
                                                        disabled={userRole !== 'club_admin'}
                                                        onChange={(e) => {
                                                            const newM = [...members];
                                                            newM[index].email = e.target.value;
                                                            setMembers(newM);
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.7rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role Designation</label>
                                                    <select
                                                        className="input-fld"
                                                        style={{ padding: '10px 14px', fontSize: '0.9rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.05)', width: '100%', color: m.role ? 'var(--fg)' : '#9ca3af' }}
                                                        value={m.role}
                                                        disabled={userRole !== 'club_admin'}
                                                        onChange={(e) => {
                                                            const newM = [...members];
                                                            newM[index].role = e.target.value;
                                                            setMembers(newM);
                                                        }}
                                                    >
                                                        <option value="" disabled>Select a Role</option>
                                                        <option value="President / Co-Chair" style={{ color: '#000' }}>President / Co-Chair</option>
                                                        <option value="Vice President" style={{ color: '#000' }}>Vice President</option>
                                                        <option value="Secretary" style={{ color: '#000' }}>Secretary</option>
                                                        <option value="Treasurer" style={{ color: '#000' }}>Treasurer</option>
                                                        <option value="Technical Head" style={{ color: '#000' }}>Technical Head</option>
                                                        <option value="Design Head" style={{ color: '#000' }}>Design Head</option>
                                                        <option value="PR / Marketing Lead" style={{ color: '#000' }}>PR / Marketing Lead</option>
                                                        <option value="Event Coordinator" style={{ color: '#000' }}>Event Coordinator</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.7rem', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Short Description / Bio</label>
                                                <input
                                                    className="input-fld"
                                                    style={{ padding: '10px 14px', fontSize: '0.9rem', background: 'var(--input-bg)', border: '1px solid rgba(var(--fg-rgb),0.05)' }}
                                                    value={m.description}
                                                    placeholder="Brief responsibilities..."
                                                    disabled={userRole !== 'club_admin'}
                                                    onChange={(e) => {
                                                        const newM = [...members];
                                                        newM[index].description = e.target.value;
                                                        setMembers(newM);
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {userRole === 'club_admin' && (
                            <div style={{ marginTop: '16px' }}>
                                <button
                                    onClick={handleSubmit}
                                    style={{ width: '100%', padding: '16px', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: 'var(--fg)', fontSize: '1.1rem', fontWeight: 'bold', borderRadius: '16px', border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(37,99,235,0.4)', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                >
                                    {loading ? (
                                        <>Saving Changes...</>
                                    ) : (
                                        isNew ? <>🚀 Register Club & Team</> : <>💾 Save All Changes</>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
