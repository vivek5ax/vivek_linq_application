'use client';

import Navbar from '@/components/Navbar';
import PublicFooter from '@/components/PublicFooter';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import QRCode from 'react-qr-code';
import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const { user } = useAuth();
  const [stopScan, setStopScan] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!qrRef.current) return;
    let timer: NodeJS.Timeout;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        timer = setTimeout(() => {
          setStopScan(true);
        }, 3000);
      } else {
        clearTimeout(timer);
        setStopScan(false); // Restart scan if they scroll away and back
      }
    }, { threshold: 0.5 });
    
    observer.observe(qrRef.current);
    
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="home-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />

      {/* Floating Animations CSS */}
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) rotate(-15deg); }
          50% { transform: translateY(-20px) rotate(-10deg); }
        }
        @keyframes float-medium {
          0%, 100% { transform: translateY(0) rotate(5deg); }
          50% { transform: translateY(-15px) rotate(10deg); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0) rotate(10deg); }
          50% { transform: translateY(-10px) rotate(15deg); }
        }
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .glass-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 32px;
          position: relative;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
        }
        .glass-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.1);
          border-color: rgba(109, 40, 217, 0.3);
        }
        .icon-badge {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg);
          border: 1px solid var(--border);
          position: absolute;
          top: -24px;
          left: 32px;
          font-size: 1.5rem;
          box-shadow: 0 8px 16px rgba(0,0,0,0.1);
        }
      `}</style>

      {/* Hero Section */}
      <section className="home-hero" style={{ position: 'relative', zIndex: 10, paddingTop: '180px', paddingBottom: '100px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="home-hero-inner" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px', position: 'relative' }}>
          
          {/* Floating Image: Students at Event */}
          <div className="hide-on-mobile" style={{ position: 'absolute', top: '-60px', left: '-80px', animation: 'float-slow 6s ease-in-out infinite' }}>
            <div style={{ width: '140px', height: '140px', background: 'url("https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80") center/cover', borderRadius: '24px', border: '4px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(109,40,217,0.4)' }} />
          </div>
          
          {/* Floating Image: College Admin */}
          <div className="hide-on-mobile" style={{ position: 'absolute', top: '100px', right: '-60px', animation: 'float-medium 5s ease-in-out infinite 1s' }}>
             <div style={{ width: '160px', height: '100px', background: 'url("https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=300&q=80") center/cover', borderRadius: '16px', border: '4px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(6,182,212,0.3)' }} />
          </div>

          {/* Floating Image: Technical Seminar */}
          <div className="hide-on-mobile" style={{ position: 'absolute', bottom: '-80px', left: '10%', animation: 'float-fast 7s ease-in-out infinite 0.5s' }}>
            <div style={{ width: '100px', height: '150px', background: 'url("https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&q=80") center/cover', borderRadius: '20px', border: '4px solid rgba(var(--fg-rgb),0.1)', boxShadow: '0 20px 40px rgba(225,29,72,0.3)' }} />
          </div>

          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: 'clamp(3rem, 6vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1.5px', marginBottom: '24px', position: 'relative', zIndex: 10 }}>
            The Ultimate College <span style={{ color: 'var(--primary)' }}>Event Ecosystem.</span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'var(--fg-muted)', maxWidth: '700px', margin: '0 auto 40px', lineHeight: 1.6, position: 'relative', zIndex: 10 }}>
            Designed for <strong>College Admins</strong> to govern, <strong>Club Admins</strong> to create, and <strong>Students</strong> to discover. Stop juggling spreadsheets and group chats.
          </p>

          <div className="home-hero-actions" style={{ display: 'flex', gap: '16px', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
            <Link href={user ? "/home" : "/signup"} style={{ 
                padding: '14px 32px', 
                borderRadius: '99px', 
                background: 'var(--primary)', 
                color: 'var(--fg)', 
                fontSize: '1.05rem', 
                fontWeight: 700,
                boxShadow: '0 8px 20px rgba(109, 40, 217, 0.4)',
                transition: 'all 0.2s',
                textDecoration: 'none'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
                {user ? "Go to Dashboard" : "Get Started Free"}
            </Link>
            <Link href="#features" style={{ 
                padding: '14px 32px', 
                borderRadius: '99px', 
                background: 'transparent', 
                border: '1px solid var(--border)',
                color: 'var(--fg)', 
                fontSize: '1.05rem', 
                fontWeight: 600,
                transition: 'all 0.2s',
                textDecoration: 'none'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
                See How It Works
            </Link>
          </div>

          <svg style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '150%', height: '150%', zIndex: -1, opacity: 0.1, pointerEvents: 'none' }} viewBox="0 0 1000 500">
             <path d="M-100,250 C 200,100 800,400 1100,200" fill="none" stroke="currentColor" strokeWidth="1" />
             <path d="M-100,150 C 300,400 700,100 1100,350" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="features" className="home-features" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px 120px' }}>
        
        {/* Row 1: The Three Roles */}
        <div className="home-role-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '24px', marginTop: '60px' }}>
          
          <div className="glass-card">
            <div className="icon-badge">🏛️</div>
            <h3 style={{ fontSize: '1.25rem', marginTop: '16px', marginBottom: '8px', fontWeight: 800 }}>College Governance</h3>
            <p style={{ color: 'var(--fg-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>Approve new clubs, monitor all campus events, and maintain a global directory of students and organizations.</p>
          </div>

          <div className="glass-card">
            <div className="icon-badge">👥</div>
            <h3 style={{ fontSize: '1.25rem', marginTop: '16px', marginBottom: '8px', fontWeight: 800 }}>Club Operations</h3>
            <p style={{ color: 'var(--fg-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>Create events, manage member approvals, broadcast updates, and scan student QR tickets directly at the door.</p>
          </div>

          <div className="glass-card">
            <div className="icon-badge">✨</div>
            <h3 style={{ fontSize: '1.25rem', marginTop: '16px', marginBottom: '8px', fontWeight: 800 }}>Student Discovery</h3>
            <p style={{ color: 'var(--fg-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>Discover events across your campus (or globally), reserve tickets instantly, and earn automatic certificates.</p>
          </div>

        </div>

        {/* Row 2: Instant QR Ticketing */}
        <div className="home-qr-grid mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '24px' }}>
          
          <div className="glass-card" style={{ padding: '40px' }}>
             <h2 style={{ fontSize: '2rem', marginBottom: '12px', fontWeight: 900 }}>Blazing Fast QR Entry</h2>
             <p style={{ color: 'var(--fg-muted)', fontSize: '1.05rem', maxWidth: '500px', marginBottom: '40px', lineHeight: 1.6 }}>
               Zero friction at the door. Students show their digital ticket on their phone, and Club Admins scan them in milliseconds using their device camera. Real-time sync ensures no double entries.
             </p>
             
             <div style={{ display: 'flex', gap: '20px' }}>
                <span style={{ padding: '8px 16px', background: 'rgba(34,197,94,0.1)', color: '#4ade80', borderRadius: '20px', fontWeight: 'bold' }}>✓ Fraud-proof</span>
                <span style={{ padding: '8px 16px', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', borderRadius: '20px', fontWeight: 'bold' }}>✓ Auto-attendance logging</span>
             </div>
          </div>

          <div ref={qrRef} className="glass-card" style={{ padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minHeight: '300px', background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(16,185,129,0.05))' }}>
            <div style={{ position: 'relative', width: '200px', height: '200px', background: 'var(--fg)', borderRadius: '24px', padding: '20px', boxShadow: '0 20px 40px var(--input-bg)' }}>
               {/* Realistic QR Code */}
               <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QRCode value="eventlynk-event-ticket-sample" size={160} />
               </div>
               
               {/* Scanning Laser Animation */}
               <div style={{ position: 'absolute', left: 0, right: 0, height: '4px', background: '#22c55e', boxShadow: '0 0 20px #22c55e', animation: stopScan ? 'none' : 'scan-line 4s infinite linear', zIndex: 10, display: stopScan ? 'none' : 'block' }} />
            </div>
          </div>

        </div>

        {/* Row 3: Real-time Communication */}
        <div className="home-communication-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
          
          <div className="glass-card" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: '300px' }}>
            <div style={{ padding: '24px', background: 'rgba(var(--fg-rgb),0.02)', borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>📢 Event Updates</div>
            <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <div style={{ alignSelf: 'flex-start', background: 'rgba(var(--fg-rgb),0.1)', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', fontSize: '0.9rem', maxWidth: '80%' }}>
                  Location changed to the Main Auditorium! 📍
               </div>
               <div style={{ alignSelf: 'flex-start', background: 'var(--primary)', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', fontSize: '0.9rem', color: 'var(--fg)', maxWidth: '80%' }}>
                  Don't forget to bring your laptops for the workshop.
               </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '16px', fontWeight: 900 }}>Real-time Announcements</h2>
            <p style={{ color: 'var(--fg-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Club Admins can broadcast messages directly to event attendees through dedicated update channels. Keep everyone in the loop effortlessly without needing to manually email a spreadsheet of students.
            </p>
          </div>

        </div>

      </section>
      
      <PublicFooter />
    </div>
  );
}
