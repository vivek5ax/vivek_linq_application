'use client';

import Navbar from '@/components/Navbar';
import PublicFooter from '@/components/PublicFooter';
import Link from 'next/link';

export default function CampusLifePage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(100px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(100px) rotate(-360deg); }
        }
      `}</style>

      <section style={{ paddingTop: '200px', paddingBottom: '120px', position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: '80vh', justifyContent: 'center' }}>
        
        {/* Abstract Campus Network Graphic */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '400px', height: '400px', zIndex: -1 }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '200px', height: '200px', borderRadius: '50%', border: '1px solid rgba(var(--fg-rgb),0.05)', animation: 'pulse-ring 4s infinite cubic-bezier(0.215, 0.61, 0.355, 1)' }} />
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(var(--fg-rgb),0.05)', animation: 'pulse-ring 4s infinite 1s cubic-bezier(0.215, 0.61, 0.355, 1)' }} />
          
          <div style={{ position: 'absolute', top: '50%', left: '50%', width: '40px', height: '40px', marginTop: '-20px', marginLeft: '-20px', background: '#3b82f6', borderRadius: '50%', boxShadow: '0 0 30px #3b82f6' }} />
          
          <div style={{ position: 'absolute', top: '50%', left: '50%', animation: 'orbit 8s linear infinite' }}>
            <div style={{ width: '24px', height: '24px', background: '#ec4899', borderRadius: '50%', marginTop: '-12px', marginLeft: '-12px', boxShadow: '0 0 20px #ec4899' }} />
          </div>
          <div style={{ position: 'absolute', top: '50%', left: '50%', animation: 'orbit 12s linear infinite reverse' }}>
            <div style={{ width: '32px', height: '32px', background: '#10b981', borderRadius: '50%', marginTop: '-16px', marginLeft: '-16px', transform: 'translateX(150px)', boxShadow: '0 0 20px #10b981' }} />
          </div>
        </div>

        <div style={{ maxWidth: '800px', margin: '0 auto', backdropFilter: 'blur(10px)', background: 'rgba(9,9,11,0.5)', borderRadius: '32px', padding: '40px 24px' }}>
          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: 'clamp(3rem, 5vw, 5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '24px' }}>
            Your Campus.<br />
            <span style={{ color: 'transparent', backgroundClip: 'text', backgroundImage: 'linear-gradient(135deg, #10b981, #3b82f6)' }}>Connected.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--fg-muted)', margin: '0 auto 40px', lineHeight: 1.6 }}>
            Step out of your bubble. Discover events from other departments, join inter-college competitions, and build a network that spans beyond your classroom walls.
          </p>
          
          <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(var(--fg-rgb),0.03)', border: '1px solid rgba(var(--fg-rgb),0.05)', padding: '24px', borderRadius: '20px', width: '200px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🌍</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>Global Events</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--fg-muted)' }}>Participate in events hosted by other colleges on the platform.</p>
            </div>
            <div style={{ background: 'rgba(var(--fg-rgb),0.03)', border: '1px solid rgba(var(--fg-rgb),0.05)', padding: '24px', borderRadius: '20px', width: '200px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🤝</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>Collaboration</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--fg-muted)' }}>Co-host events with other clubs to maximize your reach.</p>
            </div>
            <div style={{ background: 'rgba(var(--fg-rgb),0.03)', border: '1px solid rgba(var(--fg-rgb),0.05)', padding: '24px', borderRadius: '20px', width: '200px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🌟</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}>Discovery</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--fg-muted)' }}>A personalized feed of activities tailored to your interests.</p>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
