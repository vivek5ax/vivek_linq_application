'use client';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClub } from '@/lib/club-utils';
import Navbar from '@/components/Navbar';
import { useModal } from '@/components/ui/ModalProvider';

export default function AddClubPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        clubAdminEmail: '',
        logoURL: ''
    });

    const handleSubmit = async () => {
        if (!user) return;
        if (!formData.name || !formData.clubAdminEmail) {
            showAlert({ title: "Missing Fields", message: "Club Name and Admin Email are required.", type: "warning" });
            return;
        }
        setLoading(true);

        try {
            // Fetch User Profile to get College ID
            const { doc, getDoc } = await import('firebase/firestore');
            const { db } = await import('@/lib/firebase');

            const userSnap = await getDoc(doc(db, 'users', user.uid));
            const userData = userSnap.data();
            const collegeId = userData?.homeCollegeId || "CMRIT";

            await createClub({
                name: formData.name,
                description: formData.description,
                collegeId: collegeId,
                logoURL: formData.logoURL,
                clubAdminEmail: formData.clubAdminEmail,
                adminIds: [],
                createdBy: user.uid,
                approvalStatus: 'PENDING'
            }, formData.clubAdminEmail);

            showAlert({ title: "Club Created", message: "The club has been successfully created and the admin has been notified.", type: "success" });
            router.push('/home');
        } catch (e) {
            console.error(e);
            showAlert({ title: "Error", message: "Failed to create club. Please try again.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    // Removed inline inputStyle in favor of global .input-fld

    const labelStyle = {
        display: 'block',
        fontSize: '0.9rem',
        fontWeight: '600',
        color: 'rgba(var(--fg-rgb),0.7)',
        marginBottom: '8px'
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <div style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px', paddingBottom: '80px' }}>

                <div style={{ background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)', borderRadius: '24px', padding: '40px' }}>
                    <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '10px' }}>Add New Club</h1>
                    <p style={{ opacity: 0.6, marginBottom: '40px' }}>Create a club entity and assign a Club Admin to manage it.</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div>
                            <label style={labelStyle}>Club Name *</label>
                            <input
                                className="input-fld"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Robotics Club"
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Club Admin Email *</label>
                            <input
                                className="input-fld"
                                value={formData.clubAdminEmail}
                                onChange={(e) => setFormData({ ...formData, clubAdminEmail: e.target.value })}
                                placeholder="Student email (must be signed up)"
                            />
                            <p style={{ fontSize: '0.8rem', opacity: 0.5, marginTop: '8px' }}>This user will be granted Club Admin permissions immediately.</p>
                        </div>

                        <div>
                            <label style={labelStyle}>Description</label>
                            <textarea
                                className="input-fld"
                                style={{ minHeight: '120px', resize: 'vertical' }}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Club mission and activities..."
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Logo URL</label>
                            <input
                                className="input-fld"
                                value={formData.logoURL}
                                onChange={(e) => setFormData({ ...formData, logoURL: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                style={{
                                    padding: '16px 32px',
                                    background: '#3b82f6',
                                    color: 'var(--fg)',
                                    borderRadius: '12px',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    cursor: 'pointer',
                                    flex: 1,
                                    opacity: loading ? 0.7 : 1,
                                    fontSize: '1rem'
                                }}
                            >
                                {loading ? 'Creating Club...' : 'Create Club'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
