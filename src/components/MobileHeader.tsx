'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';

export default function MobileHeader() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();

    if (!user) return null;

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <header 
            className="show-on-mobile"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: '60px',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid var(--border)',
                display: 'none', /* Overridden to flex in globals.css show-on-mobile */
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                zIndex: 99,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
            }}
        >
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
                <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '1.5rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    EventLynk
                </span>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Theme Toggle Button */}
                <button 
                    onClick={toggleTheme}
                    title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    style={{ background: 'none', border: 'none', color: 'var(--fg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', fontSize: '1.2rem', transition: 'background 0.2s' }}
                >
                    {theme === 'dark' ? '☀️' : '🌙'}
                </button>

                {/* Sign Out Button */}
                <button 
                    onClick={handleLogout}
                    title="Sign Out"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', fontSize: '1.1rem', transition: 'background 0.2s' }}
                >
                    🚪
                </button>
            </div>
        </header>
    );
}
