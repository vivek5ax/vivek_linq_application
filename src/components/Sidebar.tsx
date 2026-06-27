'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/types';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const pathname = usePathname();
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isPinned, setIsPinned] = useState(true);
    const [isHovered, setIsHovered] = useState(false);
    const [isForceClosed, setIsForceClosed] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchProfile = async () => {
            const snap = await getDoc(doc(db, 'users', user.uid));
            if (snap.exists()) {
                setProfile(snap.data() as UserProfile);
            }
        };
        fetchProfile();
    }, [user]);

    if (!user) return null;

    const baseLinks = [
        { href: '/home', label: 'Home', icon: '🏠' },
    ];

    let roleLinks: { href: string; label: string; icon: string }[] = [];

    if (profile?.role === 'student') {
        roleLinks = [
            { href: '/dashboard', label: 'My Events', icon: '📅' },
            { href: '/certificates', label: 'Certificates', icon: '🎓' },
        ];
    } else if (profile?.role === 'club_admin') {
        roleLinks = [
            { href: '/dashboard', label: 'Club Dashboard', icon: '📊' },
            { href: '/manage-club', label: 'Manage Club', icon: '⚙️' },
            { href: '/events/create', label: 'Create Event', icon: '➕' },
        ];
    } else if (profile?.role === 'club_member') {
        roleLinks = [
            { href: '/dashboard', label: 'Club Dashboard', icon: '📊' },
            { href: '/manage-club', label: 'Manage Club', icon: '⚙️' },
        ];
    } else if (profile?.role === 'college_admin') {
        roleLinks = [
            { href: '/dashboard', label: 'College Overview', icon: '🏫' },
            { href: '/inter-college', label: 'Inter College', icon: '🌍' },
            { href: '/dashboard/college-admin/approvals', label: 'Club Approvals', icon: '✅' },
            { href: '/dashboard/college-admin/add-club', label: 'Add New Club', icon: '➕' },
        ];
    } else {
        roleLinks = [
            { href: '/dashboard', label: 'Dashboard', icon: '📊' }
        ];
    }

    const allLinks = [...baseLinks, ...roleLinks, { href: '/profile', label: 'Profile Settings', icon: '👤' }];

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const isExpanded = isPinned || (isHovered && !isForceClosed);

    return (
        <aside 
            className="sidebar-container"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => { setIsHovered(false); setIsForceClosed(false); }}
            style={{
                width: isExpanded ? '280px' : '88px',
                height: '100vh',
                position: 'sticky',
                top: 0,
                background: 'var(--bg-card)',
                borderRight: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                padding: isExpanded ? '32px 24px' : '32px 16px',
                backdropFilter: 'blur(20px)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 50,
                overflowX: 'hidden'
            }}
        >
            {/* Header: Hamburger & Logo */}
            <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '48px', paddingLeft: isExpanded ? '8px' : '0', justifyContent: isExpanded ? 'flex-start' : 'center' }}>
                <button 
                    onClick={() => {
                        if (isPinned) {
                            setIsPinned(false);
                            setIsForceClosed(true);
                        } else {
                            setIsPinned(true);
                            setIsForceClosed(false);
                        }
                    }}
                    title={isPinned ? "Unpin sidebar" : "Pin sidebar"}
                    style={{ background: 'none', border: 'none', color: 'var(--fg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb), 0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', opacity: isExpanded ? 1 : 0, width: isExpanded ? 'auto' : 0, overflow: 'hidden', transition: 'opacity 0.2s' }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginRight: '16px' }}>
                        <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '1.8rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            EventLynk
                        </span>
                    </Link>

                    {/* Theme Toggle Button */}
                    <button 
                        onClick={toggleTheme}
                        title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        style={{ background: 'none', border: 'none', color: 'var(--fg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(var(--fg-rgb), 0.1)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="hide-on-mobile" style={{ 
                    fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: isExpanded ? 0.5 : 0, 
                    height: isExpanded ? 'auto' : 0,
                    marginBottom: isExpanded ? '8px' : 0, paddingLeft: '12px', fontWeight: 600,
                    transition: 'all 0.2s', whiteSpace: 'nowrap'
                }}>
                    Navigation
                </div>
                {allLinks.map(link => {
                    const isDashboardOverview = link.href === '/dashboard' && (
                        pathname === '/dashboard' ||
                        pathname.startsWith('/dashboard/college-admin/clubs') ||
                        pathname.startsWith('/dashboard/college-admin/events') ||
                        pathname.startsWith('/events/')
                    );
                    const isProfileSettings = link.href === '/profile';
                    const isActive = isDashboardOverview || (
                        pathname === link.href || 
                        (link.href !== '/' && link.href !== '/dashboard' && !isProfileSettings && pathname.startsWith(link.href))
                    );

                    return (
                        <Link 
                            key={link.href} 
                            href={link.href}
                            className="sidebar-nav-link"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                padding: '12px',
                                borderRadius: '14px',
                                background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                                color: isActive ? '#60a5fa' : 'var(--fg)',
                                fontWeight: isActive ? 600 : 500,
                                transition: 'all 0.2s ease',
                                border: isActive ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                                justifyContent: isExpanded ? 'flex-start' : 'center',
                                whiteSpace: 'nowrap'
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) e.currentTarget.style.background = 'rgba(var(--fg-rgb), 0.04)';
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) e.currentTarget.style.background = 'transparent';
                            }}
                            title={!isExpanded ? link.label : undefined}
                        >
                            <span className="sidebar-nav-icon" style={{ fontSize: '1.2rem', opacity: isActive ? 1 : 0.7 }}>{link.icon}</span>
                            <span className="sidebar-nav-text" style={{ 
                                opacity: isExpanded ? 1 : 0, 
                                width: isExpanded ? 'auto' : 0, 
                                overflow: 'hidden',
                                transition: 'opacity 0.2s'
                            }}>{link.label}</span>
                        </Link>
                    )
                })}
            </nav>

            {/* User Profile Footer */}
            <div className="sidebar-footer" style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid var(--glass-border)' }}>
                <div style={{ 
                    display: 'flex', alignItems: 'center', gap: '14px', padding: isExpanded ? '12px' : '8px', 
                    background: 'rgba(var(--fg-rgb), 0.03)', borderRadius: '16px', border: '1px solid var(--glass-border)',
                    justifyContent: isExpanded ? 'flex-start' : 'center'
                }}>
                    <div style={{ minWidth: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #9333ea)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', color: 'var(--fg)' }}>
                        {user.displayName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div style={{ 
                        flex: 1, overflow: 'hidden', 
                        opacity: isExpanded ? 1 : 0, 
                        width: isExpanded ? 'auto' : 0,
                        transition: 'opacity 0.2s'
                    }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {user.displayName || 'User'}
                        </div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {profile?.role ? profile.role.replace('_', ' ') : 'Loading...'}
                        </div>
                    </div>
                </div>
                
                <button 
                    onClick={handleLogout}
                    title={!isExpanded ? 'Sign Out' : undefined}
                    style={{
                        width: '100%',
                        marginTop: '12px',
                        padding: '12px',
                        borderRadius: '14px',
                        background: 'rgba(239,68,68,0.1)',
                        color: '#ef4444',
                        border: '1px solid rgba(239,68,68,0.2)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isExpanded ? 'center' : 'center',
                        gap: '8px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)' }}
                >
                    <span style={{ fontSize: '1.2rem' }}>🚪</span>
                    <span style={{ 
                        opacity: isExpanded ? 1 : 0, 
                        width: isExpanded ? 'auto' : 0,
                        overflow: 'hidden',
                        transition: 'opacity 0.2s',
                        whiteSpace: 'nowrap'
                    }}>Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
