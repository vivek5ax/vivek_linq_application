'use client';

import Navbar from '@/components/Navbar';
import PublicFooter from '@/components/PublicFooter';
import Link from 'next/link';

export default function ClubsPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />

      <style>{`
        @keyframes float-y {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .bento-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 32px;
          padding: 40px;
          position: relative;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
        }
        .bento-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
          border-color: rgba(56, 189, 248, 0.4);
        }
      `}</style>

      {/* Hero Section */}
      <section style={{ paddingTop: '200px', paddingBottom: '80px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px' }}>
          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: 'clamp(3rem, 5vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '24px' }}>
            Empower your <span style={{ color: '#38bdf8' }}>Student Leaders.</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--fg-muted)', maxWidth: '650px', margin: '0 auto 40px', lineHeight: 1.6 }}>
            Give your club admins the tools they need to thrive. From managing members to broadcasting updates and analyzing engagement, EventLynk is the ultimate club command center.
          </p>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 120px' }}>
        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '24px' }}>
          
          <div className="bento-card" style={{ background: 'linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.8))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
              <div style={{ width: '48px', height: '48px', background: '#38bdf8', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', boxShadow: '0 8px 16px rgba(56,189,248,0.3)' }}>👥</div>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>Member Management</h2>
            </div>
            <p style={{ color: 'var(--fg-muted)', fontSize: '1.1rem', lineHeight: 1.6, maxWidth: '400px' }}>
              Approve new members, assign roles, and maintain a centralized directory of everyone in your club. Say goodbye to scattered WhatsApp groups.
            </p>
            <div style={{ position: 'absolute', right: '-40px', bottom: '-40px', width: '300px', height: '200px', background: 'var(--bg)', borderRadius: '24px', border: '1px solid var(--border)', boxShadow: '-10px -10px 30px var(--input-bg)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', animation: 'float-y 5s infinite ease-in-out' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(var(--fg-rgb),0.05)', padding: '12px', borderRadius: '12px' }}>
                 <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--fg-muted)' }} />
                 <div style={{ flex: 1, height: '8px', background: '#334155', borderRadius: '4px' }} />
                 <div style={{ width: '60px', height: '24px', background: '#22c55e', borderRadius: '12px' }} />
               </div>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(var(--fg-rgb),0.05)', padding: '12px', borderRadius: '12px' }}>
                 <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--fg-muted)' }} />
                 <div style={{ flex: 1, height: '8px', background: '#334155', borderRadius: '4px' }} />
                 <div style={{ width: '60px', height: '24px', background: '#eab308', borderRadius: '12px' }} />
               </div>
            </div>
          </div>

          <div className="bento-card">
            <div style={{ width: '48px', height: '48px', background: '#ec4899', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '24px', boxShadow: '0 8px 16px rgba(236,72,153,0.3)' }}>📢</div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px' }}>Broadcast Channels</h2>
            <p style={{ color: 'var(--fg-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Send instant updates to specific event attendees or your entire club roster. Keep everyone in the loop effortlessly.
            </p>
          </div>

        </div>

        <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          <div className="bento-card">
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px' }}>Event Creation</h2>
            <p style={{ color: 'var(--fg-muted)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '32px' }}>
              Draft, schedule, and publish events in minutes. Add rich descriptions, custom banners, and capacity limits.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ padding: '6px 12px', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>Dates</span>
              <span style={{ padding: '6px 12px', background: 'rgba(16,185,129,0.1)', color: '#34d399', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>Venues</span>
              <span style={{ padding: '6px 12px', background: 'rgba(168,85,247,0.1)', color: '#c084fc', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>Limits</span>
            </div>
          </div>

          <div className="bento-card">
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px' }}>Deep Analytics</h2>
            <p style={{ color: 'var(--fg-muted)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '32px' }}>
              Understand your club's impact. Track attendance rates, member growth, and engagement metrics over time.
            </p>
            <div style={{ height: '60px', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
              {[40, 70, 45, 90, 65, 100, 80].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, background: 'linear-gradient(180deg, #38bdf8, transparent)', borderRadius: '4px 4px 0 0', opacity: 0.8 }} />
              ))}
            </div>
          </div>

        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
