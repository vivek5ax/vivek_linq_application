'use client';
import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, useSearchParams } from 'next/navigation';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore'; // Added updateDoc
import { db } from '@/lib/firebase';
import { UserProfile, Role } from '@/types';

const parseRole = (value: string | null): Role | null => {
    if (value === 'student' || value === 'club_admin' || value === 'college_admin' || value === 'club_member') {
        return value;
    }
    return null;
};

const readOnboardingPrefill = (searchParams?: ReturnType<typeof useSearchParams>) => {
    const queryRole = parseRole(searchParams?.get('role') || null);
    const queryInstitution = searchParams?.get('institution') || '';

    if (typeof window === 'undefined') return { role: queryRole, institution: queryInstitution, branch: '', rollNumber: '' };
    try {
        const raw = window.sessionStorage.getItem('eventlynk_onboarding_prefill');
        if (!raw) return { role: queryRole, institution: queryInstitution, branch: '', rollNumber: '' };
        const parsed = JSON.parse(raw) as { role?: Role | null; institution?: string; branch?: string; rollNumber?: string };
        return {
            role: parsed.role || queryRole || null,
            institution: parsed.institution || queryInstitution || '',
            branch: parsed.branch || '',
            rollNumber: parsed.rollNumber || ''
        };
    } catch {
        return { role: queryRole, institution: queryInstitution, branch: '', rollNumber: '' };
    }
};

function OnboardingContent() {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);

    // State for missing core fields (fallback)
    const [needsCoreInfo, setNeedsCoreInfo] = useState(false);
    const prefill = readOnboardingPrefill(searchParams);
    const [role, setRole] = useState<Role | null>(prefill.role);
    const [institution, setInstitution] = useState(prefill.institution);

    // State for secondary fields (New Onboarding)
    const [bio, setBio] = useState('');
    const [interests, setInterests] = useState<string[]>([]);
    const [phone, setPhone] = useState('');

    useEffect(() => {
        if (!user) return;

        const checkProfile = async () => {
            try {
                const docRef = doc(db, 'users', user.uid);
                const snap = await getDoc(docRef);

                if (snap.exists()) {
                    const data = snap.data() as UserProfile;
                    setRole((data.role as Role) || prefill.role || null);
                    setInstitution(data.homeCollegeId || prefill.institution || '');
                    if (!data.role || !data.homeCollegeId) {
                        setNeedsCoreInfo(true);
                    } else {
                        setNeedsCoreInfo(false);
                    }
                } else {
                    setNeedsCoreInfo(true);
                    setRole(prefill.role);
                    setInstitution(prefill.institution);
                }
            } catch (e) {
                console.error(e);
            }
        };
        checkProfile();
    }, [user]);

    const toggleInterest = (interest: string) => {
        if (interests.includes(interest)) {
            setInterests(interests.filter(i => i !== interest));
        } else {
            setInterests([...interests, interest]);
        }
    };

    const handleSubmit = async () => {
        if (!user) return;
        setLoading(true);

        try {
            const userRef = doc(db, 'users', user.uid);

            const updateData: any = {
                bio,
                interests,
                phone,
                onboardingCompleted: true,
                ...(role === 'student' && prefill.branch && { branch: prefill.branch }),
                ...(role === 'student' && prefill.rollNumber && { rollNumber: prefill.rollNumber })
            };

            if (needsCoreInfo) {
                if (!role || !institution) return;

                if (role === 'club_admin' && user.email) {
                    const { linkClubAdmin } = await import('@/lib/auth-utils');
                    await linkClubAdmin(user.uid, user.email);
                } else if (role === 'club_member' && user.email) {
                    const { linkClubMember } = await import('@/lib/auth-utils');
                    await linkClubMember(user.uid, user.email);
                }

                const snap = await getDoc(userRef);
                if (!snap.exists()) {
                    const newProfile: UserProfile = {
                        uid: user.uid,
                        email: user.email!,
                        displayName: user.displayName || 'User',
                        createdAt: Date.now(),
                        role: role,
                        homeCollegeId: institution,
                        ...updateData
                    };
                    await setDoc(userRef, newProfile);
                } else {
                    await updateDoc(userRef, {
                        role: role,
                        homeCollegeId: institution,
                        ...updateData
                    });
                }
            } else {
                await updateDoc(userRef, updateData);
            }

            const { getDashboardRoute } = await import('@/lib/auth-utils');
            router.push(getDashboardRoute(role));
        } catch (error) {
            console.error("Error updating profile:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="onboarding-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="glass-panel mobile-padding onboarding-card" style={{ width: '100%', maxWidth: '700px', padding: '3rem', position: 'relative' }}>

                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                    {needsCoreInfo ? "Complete Your Profile" : "Personalize Your Feed"}
                </h1>
                <p style={{ opacity: 0.7, marginBottom: '2rem' }}>
                    {needsCoreInfo ? "We need a few more details." : "Add a bio and interests to get better event recommendations."}
                </p>

                {needsCoreInfo ? (
                    <div style={{ paddingBottom: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Core Details</h3>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Role</label>
                            <div className="onboarding-role-grid" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {(['student', 'club_admin', 'college_admin', 'club_member'] as Role[]).map((r) => (
                                    <button key={r} onClick={() => setRole(r)} style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: role === r ? '1px solid var(--primary)' : '1px solid var(--glass-border)', background: role === r ? 'rgba(59,130,246,0.2)' : 'transparent', color: 'white' }}>
                                        {r.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Institution</label>
                            <input value={institution} onChange={e => setInstitution(e.target.value)} placeholder="College Name" className="input-fld" />
                        </div>
                    </div>
                ) : (
                    <div style={{ paddingBottom: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Core Details</h3>
                        <p style={{ opacity: 0.7, marginBottom: '1rem', fontSize: '0.9rem' }}>
                            These details were captured during account creation.
                        </p>
                        <div className="onboarding-core-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <input value={role ? role.replace('_', ' ') : ''} className="input-fld" readOnly style={{ opacity: 0.9 }} />
                            <input value={institution} className="input-fld" readOnly style={{ opacity: 0.9 }} />
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Bio</label>
                        <textarea
                            value={bio} onChange={e => setBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            className="input-fld"
                            style={{ minHeight: '100px', resize: 'vertical' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Interests</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {['Coding', 'Music', 'Sports', 'Art', 'Debate', 'Gaming', 'Startups', 'Dance'].map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => toggleInterest(tag)}
                                    style={{
                                        padding: '0.4rem 1rem', borderRadius: '50px', fontSize: '0.85rem', cursor: 'pointer',
                                        background: interests.includes(tag) ? 'var(--primary)' : 'rgba(var(--fg-rgb),0.05)',
                                        border: 'none', color: 'white', transition: 'all 0.2s'
                                    }}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phone (Optional)</label>
                        <input
                            type="tel"
                            value={phone} onChange={e => setPhone(e.target.value)}
                            placeholder="+91..."
                            className="input-fld"
                        />
                    </div>
                </div>

                <button
                    disabled={loading}
                    onClick={handleSubmit}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '2rem' }}
                >
                    {loading ? 'Saving...' : 'Finish Profile'}
                </button>
            </div>
        </div>
    );
}

export default function OnboardingPage() {
    return (
        <Suspense fallback={<div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
            <OnboardingContent />
        </Suspense>
    );
}
