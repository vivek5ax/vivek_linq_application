'use client';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from '@/lib/theme-context';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const noNavbarRoutes = ['/home', '/dashboard', '/profile', '/manage-club', '/tickets'];
    const shouldHide = noNavbarRoutes.some(route => pathname.startsWith(route)) || pathname.startsWith('/events/');
    if (shouldHide) return null;

    return (
        <nav className="public-navbar" style={{
            position: 'fixed',
            top: 0, left: 0, right: 0,
            zIndex: 100,
            transition: 'all 0.3s ease',
            padding: scrolled ? '12px 24px' : '24px 32px',
            background: scrolled ? 'var(--glass-bg)' : 'transparent',
            backdropFilter: scrolled ? 'blur(20px)' : 'none',
            borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                
                {/* Logo Area */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                    <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '1.6rem', fontWeight: 900, color: 'var(--fg)', letterSpacing: '-0.5px' }}>
                        EventLynk
                    </span>
                </Link>

                {/* Central Nav Links */}
                <div className="public-navbar-links" style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    <Link href="/events" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--fg-muted)', transition: 'color 0.2s', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--fg-muted)'}>
                        Events
                    </Link>
                    <Link href="/clubs" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--fg-muted)', transition: 'color 0.2s', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--fg-muted)'}>
                        Clubs
                    </Link>
                    <Link href="/campus-life" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--fg-muted)', transition: 'color 0.2s', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--fg-muted)'}>
                        Campus Life
                    </Link>
                    <Link href="/about" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--fg-muted)', transition: 'color 0.2s', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--fg-muted)'}>
                        About
                    </Link>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    
                    {/* Theme Toggle */}
                    <button 
                        onClick={toggleTheme}
                        style={{ background: 'none', border: 'none', color: 'var(--fg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        aria-label="Toggle Theme"
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>

                    {!user ? (
                        <>
                            <Link href="/login" style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--fg)', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--fg)'}>
                                Login
                            </Link>
                            <Link href="/signup" style={{ 
                                padding: '10px 24px', 
                                borderRadius: '8px', 
                                background: 'var(--primary)', 
                                color: 'var(--fg)', 
                                fontSize: '0.95rem', 
                                fontWeight: 700,
                                transition: 'all 0.2s',
                                border: 'none'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(109, 40, 217, 0.3)' }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
                            >
                                Sign Up
                            </Link>
                        </>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <Link href="/home" style={{ 
                                padding: '10px 24px', 
                                borderRadius: '8px', 
                                background: 'var(--primary)', 
                                color: 'var(--fg)', 
                                fontSize: '0.95rem', 
                                fontWeight: 700,
                                transition: 'all 0.2s'
                            }}>
                                Explore
                            </Link>
                        </div>
                    )}
                </div>

            </div>
        </nav>
    );
}
