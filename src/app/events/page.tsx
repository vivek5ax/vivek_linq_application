'use client';

import Navbar from '@/components/Navbar';
import PublicFooter from '@/components/PublicFooter';
import Link from 'next/link';

export default function EventsPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.4); }
          50% { box-shadow: 0 0 40px rgba(139, 92, 246, 0.8); }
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
          border-color: rgba(139, 92, 246, 0.3);
        }
      `}</style>

      {/* Hero Section */}
      <section style={{ paddingTop: '180px', paddingBottom: '100px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ position: 'absolute', top: '10%', left: '15%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: -1 }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '15%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)', filter: 'blur(50px)', zIndex: -1 }} />

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'inline-block', padding: '8px 16px', background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '24px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
            ✨ Seamless Event Management
          </div>
          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: 'clamp(3rem, 5vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '24px' }}>
            Host incredible events.<br />
            <span style={{ color: 'transparent', backgroundClip: 'text', backgroundImage: 'linear-gradient(135deg, #a78bfa, #38bdf8)' }}>Zero friction.</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--fg-muted)', maxWidth: '600px', margin: '0 auto 40px', lineHeight: 1.6 }}>
            From ticket sales to QR door entry and automatic certificates, EventLynk handles the boring stuff so you can focus on the experience.
          </p>
        </div>
      </section>

      {/* 3D Features Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 120px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          
          <div className="glass-card" style={{ animation: 'float 6s ease-in-out infinite' }}>
            <div style={{ width: '100%', height: '200px', background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(56,189,248,0.1))', borderRadius: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', width: '150%', height: '150%', background: 'linear-gradient(45deg, transparent, rgba(var(--fg-rgb),0.05), transparent)', transform: 'rotate(45deg)', animation: 'glow 3s infinite alternate' }} />
              <span style={{ fontSize: '4rem', filter: 'drop-shadow(0 10px 20px var(--input-bg))' }}>🎟️</span>
            </div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px', fontWeight: 800 }}>Smart Ticketing</h3>
            <p style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>Beautiful, customizable tickets generated instantly for your attendees. No more manual spreadsheets or chaotic entry lines.</p>
          </div>

          <div className="glass-card" style={{ animation: 'float 7s ease-in-out infinite 1s' }}>
            <div style={{ width: '100%', height: '200px', background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(56,189,248,0.1))', borderRadius: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ width: '80px', height: '80px', border: '4px dashed #34d399', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'glow 2s infinite alternate' }}>
                <span style={{ fontSize: '2rem' }}>📱</span>
              </div>
            </div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px', fontWeight: 800 }}>Lightning Fast QR Entry</h3>
            <p style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>Scan attendees in milliseconds using any smartphone camera. Real-time sync means no double entries and perfect attendance logs.</p>
          </div>

          <div className="glass-card" style={{ animation: 'float 6s ease-in-out infinite 0.5s' }}>
            <div style={{ width: '100%', height: '200px', background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(239,68,68,0.1))', borderRadius: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <span style={{ fontSize: '4rem', filter: 'drop-shadow(0 10px 20px var(--input-bg))' }}>🏆</span>
            </div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px', fontWeight: 800 }}>Auto-Certificates</h3>
            <p style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>When the event ends, verified attendees automatically receive beautiful completion certificates directly in their student dashboard.</p>
          </div>

        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
