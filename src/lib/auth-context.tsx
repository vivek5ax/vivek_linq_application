'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
    User,
    onAuthStateChanged,
    signInWithPopup,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut
} from 'firebase/auth';
import { auth } from './firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signInWithGoogle: () => Promise<User | null>;
    logout: () => Promise<void>;
    signUpWithEmail: (email: string, password: string) => Promise<User>;
    signInWithEmail: (email: string, password: string) => Promise<User>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signInWithGoogle: async () => null,
    logout: async () => { },
    signUpWithEmail: async () => { throw new Error("Not implemented") },
    signInWithEmail: async () => { throw new Error("Not implemented") },
});

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from '@/types';

const buildOnboardingUrl = (role?: string, institution?: string) => {
    const params = new URLSearchParams();
    if (role) params.set('role', role);
    if (institution) params.set('institution', institution);
    const query = params.toString();
    return query ? `/onboarding?${query}` : '/onboarding';
};

const readPrefillFromSession = () => {
    if (typeof window === 'undefined') return { role: '', institution: '' };
    try {
        const raw = window.sessionStorage.getItem('eventlynk_onboarding_prefill');
        if (!raw) return { role: '', institution: '' };
        const parsed = JSON.parse(raw) as { role?: string; institution?: string };
        return {
            role: parsed.role || '',
            institution: parsed.institution || ''
        };
    } catch {
        return { role: '', institution: '' };
    }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                // Check if user profile exists in Firestore
                const userRef = doc(db, 'users', user.uid);
                const currentPathname = window.location.pathname;
                try {
                    const userSnap = await getDoc(userRef);
                    if (!userSnap.exists()) {
                        let isAutoCreated = false;
                        if (user.email) {
                            const { linkClubMember } = await import('@/lib/auth-utils');
                            const result = await linkClubMember(user.uid, user.email);
                            if (result.matchedClubId) {
                                const newProfile: UserProfile = {
                                    uid: user.uid,
                                    email: user.email,
                                    displayName: user.displayName || 'User',
                                    role: 'club_member',
                                    homeCollegeId: '',
                                    clubId: result.matchedClubId,
                                    clubName: result.matchedClubName,
                                    onboardingCompleted: true,
                                    createdAt: Date.now()
                                };
                                await setDoc(userRef, newProfile);
                                isAutoCreated = true;
                                const { getDashboardRoute } = await import('@/lib/auth-utils');
                                router.push(getDashboardRoute('club_member'));
                            }
                        }

                        if (!isAutoCreated) {
                            if (currentPathname !== '/onboarding' && currentPathname !== '/signup') {
                                const sessionPrefill = readPrefillFromSession();
                                router.push(buildOnboardingUrl(sessionPrefill.role, sessionPrefill.institution));
                            }
                        }
                    } else if (!userSnap.data().onboardingCompleted && userSnap.data().role !== 'club_member') {
                        if (currentPathname !== '/onboarding' && currentPathname !== '/signup') {
                            const profile = userSnap.data() as UserProfile;
                            router.push(buildOnboardingUrl(profile.role, profile.homeCollegeId));
                        }
                    } else {
                        // Profile exists and onboarding is complete (or bypassed)
                        const authPaths = ['/login', '/signup'];
                        if (authPaths.includes(currentPathname)) {
                            const { getDashboardRoute } = await import('@/lib/auth-utils');
                            router.push(getDashboardRoute(userSnap.data().role));
                        }
                    }
                } catch (err) {
                    console.error("Error checking user profile:", err);
                }
            }
            setUser(user);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    const signUpWithEmail = async (email: string, pass: string) => {
        try {
            const result = await createUserWithEmailAndPassword(auth, email, pass);
            return result.user;
        } catch (error) {
            console.error("Error signing up", error);
            throw error;
        }
    };

    const signInWithEmail = async (email: string, pass: string) => {
        try {
            const { signInWithEmailAndPassword } = await import('firebase/auth');
            const result = await signInWithEmailAndPassword(auth, email, pass);
            return result.user;
        } catch (error) {
            console.error("Error signing in", error);
            throw error;
        }
    };

    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            // The auth state listener will handle the redirection logic
            return result.user;
        } catch (error) {
            console.error("Error signing in with Google", error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await firebaseSignOut(auth);
            router.push('/');
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout, signUpWithEmail, signInWithEmail }}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
