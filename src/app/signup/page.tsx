'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { collection, doc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile, Role } from '@/types';
import { updateProfile } from 'firebase/auth';

export default function SignupPage() {
    const { signUpWithEmail, signInWithGoogle } = useAuth();
    const router = useRouter();

    const [role, setRole] = useState<Role>('student');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Form States
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        institution: '',
        rollNumber: '', // Student only
        branch: '', // Student only
        clubName: '', // Club Admin only
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const createProfile = async (user: any) => {
        const userRef = doc(db, 'users', user.uid);
        let matchedClubId = '';
        let matchedClubName = '';

        if (role === 'club_admin' && user.email) {
            const { linkClubAdmin } = await import('@/lib/auth-utils');
            const result = await linkClubAdmin(user.uid, user.email);
            matchedClubId = result.matchedClubId;
            matchedClubName = result.matchedClubName;
        } else if (role === 'club_member' && user.email) {
            const { linkClubMember } = await import('@/lib/auth-utils');
            const result = await linkClubMember(user.uid, user.email);
            matchedClubId = result.matchedClubId;
            matchedClubName = result.matchedClubName;
        }

        const profile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName: `${formData.firstName} ${formData.lastName}`.trim() || user.displayName || 'User',
            ...(user.photoURL ? { photoURL: user.photoURL } : {}),
            role: role,
            homeCollegeId: formData.institution, // Using name as ID for MVP
            ...(matchedClubId ? { clubId: matchedClubId } : {}),
            ...(matchedClubName ? { clubName: matchedClubName } : {}),
            onboardingCompleted: role === 'club_member' ? true : false,
            createdAt: Date.now(),
            // Add specific fields to metadata if needed, strictly typed below
        };

        // We can add extra fields to the doc, though they aren't in UserProfile interface strictly yet
        // For now, we mix them in.
        const extendedProfile = {
            ...profile,
            ...(role === 'student' && { rollNumber: formData.rollNumber, branch: formData.branch }),
            ...((role === 'club_admin' || role === 'club_member') && !matchedClubName && { clubName: formData.clubName }),
        };

        await setDoc(userRef, extendedProfile);

        // Club linking is now handled inside linkClubAdmin utility
    };

    const buildOnboardingUrl = () => {
        const params = new URLSearchParams({
            role,
            institution: formData.institution,
        });
        return `/onboarding?${params.toString()}`;
    };

    const saveOnboardingPrefill = () => {
        if (typeof window === 'undefined') return;
        window.sessionStorage.setItem(
            'eventlynk_onboarding_prefill',
            JSON.stringify({
                role,
                institution: formData.institution,
                branch: formData.branch,
                rollNumber: formData.rollNumber
            })
        );
    };

    const handleManualSignup = async () => {
        if (!formData.email || !formData.password || !formData.institution) {
            setError("Please fill in all required fields.");
            return;
        }
        if (role === 'student' && (!formData.rollNumber || !formData.branch)) {
            setError("Please provide your Roll Number and Branch.");
            return;
        }
        if ((role === 'club_admin' || role === 'club_member') && !formData.clubName) {
            setError("Please provide your Club Name.");
            return;
        }
        setIsLoading(true);
        setError('');

        try {
            saveOnboardingPrefill();
            const user = await signUpWithEmail(formData.email, formData.password);
            // Update auth profile name
            await updateProfile(user, { displayName: `${formData.firstName} ${formData.lastName}` });
            await createProfile(user);

            if (role === 'club_member') {
                const { getDashboardRoute } = await import('@/lib/auth-utils');
                router.push(getDashboardRoute(role));
            } else {
                router.push(buildOnboardingUrl());
            }
        } catch (err: any) {
            setError(err.message || "Failed to sign up");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
        if (!formData.institution) {
            setError("Please enter your Institution Name before continuing with Google.");
            return;
        }
        if (role === 'student' && (!formData.rollNumber || !formData.branch)) {
            setError("Please provide your Roll Number and Branch before continuing with Google.");
            return;
        }
        if ((role === 'club_admin' || role === 'club_member') && !formData.clubName) {
            setError("Please provide your Club Name before continuing with Google.");
            return;
        }
        setIsLoading(true);
        setError('');

        try {
            saveOnboardingPrefill();
            const user = await signInWithGoogle();
            if (user) {
                await createProfile(user);

                if (role === 'club_member') {
                    const { getDashboardRoute } = await import('@/lib/auth-utils');
                    router.push(getDashboardRoute(role));
                } else {
                    router.push(buildOnboardingUrl());
                }
            }
        } catch (err: any) {
            setError(err.message || "Google sign in failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div style={{
                position: 'absolute', bottom: '0', right: '50%', transform: 'translate(50%, 50%)',
                width: '600px', height: '600px', background: 'var(--accent)', opacity: 0.1,
                filter: 'blur(100px)', borderRadius: '50%', zIndex: -1
            }} />

            <div className="glass-panel auth-card mobile-padding" style={{ maxWidth: '480px' }}>
                <h1 style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>Create Account</h1>

                {/* Role Toggles */}
                <div className="mobile-scroll-x" style={{ display: 'flex', background: 'var(--input-bg)', padding: '4px', borderRadius: '12px', marginBottom: '1.5rem' }}>
                    {(['student', 'club_admin', 'club_member', 'college_admin'] as Role[]).map((r) => (
                        <button
                            key={r}
                            onClick={() => setRole(r)}
                            style={{
                                flex: 1,
                                padding: '0.6rem',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                border: 'none',
                                cursor: 'pointer',
                                background: role === r ? 'var(--primary)' : 'transparent',
                                color: role === r ? 'white' : 'rgba(var(--fg-rgb),0.6)',
                                transition: 'all 0.2s'
                            }}
                        >
                            {r === 'student' ? 'Student' : r === 'club_admin' ? 'Club Lead' : r === 'club_member' ? 'Club Member' : 'College'}
                        </button>
                    ))}
                </div>

                {error && <div style={{ color: '#f87171', fontSize: '0.9rem', marginBottom: '1rem', background: 'rgba(248,113,113,0.1)', padding: '0.5rem', borderRadius: '8px' }}>{error}</div>}

                <div className="signup-form-stack" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', textAlign: 'left' }}>
                    <div className="signup-name-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                        <input name="firstName" placeholder="First Name" className="input-fld" onChange={handleInputChange} />
                        <input name="lastName" placeholder="Last Name" className="input-fld" onChange={handleInputChange} />
                    </div>

                    <input name="email" type="email" placeholder="Email Address" className="input-fld" onChange={handleInputChange} />
                    <input name="password" type="password" placeholder="Create Password" className="input-fld" onChange={handleInputChange} />

                    <input name="institution" placeholder="Institution Name (Required)" className="input-fld" style={{ borderColor: !formData.institution ? 'rgba(var(--fg-rgb),0.1)' : 'var(--glass-border)' }} onChange={handleInputChange} />

                    {/* Role Specific Fields */}
                    {role === 'student' && (
                        <div className="signup-student-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <input name="rollNumber" placeholder="Roll Number (Required)" className="input-fld" style={{ borderColor: !formData.rollNumber ? 'rgba(var(--fg-rgb),0.1)' : 'var(--glass-border)' }} onChange={handleInputChange} />
                            <input name="branch" placeholder="Branch (e.g. CSE) (Required)" className="input-fld" style={{ borderColor: !formData.branch ? 'rgba(var(--fg-rgb),0.1)' : 'var(--glass-border)' }} onChange={handleInputChange} />
                        </div>
                    )}

                    {(role === 'club_admin' || role === 'club_member') && (
                        <input name="clubName" placeholder="Club Name (Required)" className="input-fld" style={{ borderColor: !formData.clubName ? 'rgba(var(--fg-rgb),0.1)' : 'var(--glass-border)' }} onChange={handleInputChange} />
                    )}

                    {role === 'college_admin' && (
                        <div style={{ fontSize: '0.8rem', color: 'rgba(var(--fg-rgb),0.5)', padding: '0 0.5rem' }}>
                            * You will be registered as the administrator for this institution. Verification may be required.
                        </div>
                    )}

                    <button onClick={handleManualSignup} className="btn btn-primary w-full" style={{ marginTop: '0.5rem' }}>
                        {isLoading ? 'Creating...' : 'Sign Up'}
                    </button>
                </div>

                {/* Separator */}
                <div style={{ position: 'relative', margin: '1.5rem 0', opacity: 0.5 }}>
                    <hr style={{ borderColor: 'var(--glass-border)' }} />
                    <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'var(--bg-card)', padding: '0 10px', fontSize: '0.8rem' }}>OR</span>
                </div>

                {/* Secondary Google Option */}
                <button
                    onClick={handleGoogleSignup}
                    className="btn"
                    style={{ width: '100%', background: 'rgba(var(--fg-rgb),0.05)', border: '1px solid var(--glass-border)', color: 'var(--fg)', gap: '0.8rem' }}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" style={{ opacity: 0.8 }}>
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                </button>

                <p style={{ marginTop: '2rem', fontSize: '0.9rem', opacity: 0.6 }}>
                    Already have an account? <Link href="/login" style={{ color: 'var(--primary)' }}>Log in</Link>
                </p>
            </div>
        </div>
    );
}
