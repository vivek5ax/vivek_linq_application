'use client';

import Navbar from '@/components/Navbar';
import PublicFooter from '@/components/PublicFooter';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />

      <section style={{ paddingTop: '200px', paddingBottom: '100px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'inline-block', padding: '8px 16px', background: 'rgba(var(--fg-rgb),0.05)', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '24px', border: '1px solid rgba(var(--fg-rgb),0.1)' }}>
            Our Mission
          </div>
          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: 'clamp(3rem, 5vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '32px' }}>
            We're building the <span style={{ color: 'transparent', backgroundClip: 'text', backgroundImage: 'linear-gradient(135deg, #f43f5e, #f59e0b)' }}>operating system</span> for college life.
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--fg-muted)', lineHeight: 1.6, marginBottom: '60px' }}>
            College administrators are drowning in paperwork. Student leaders are managing clubs on WhatsApp. Students are missing out on events because they simply didn't know they existed.<br/><br/>
            EventLynk exists to fix this fragmented ecosystem.
          </p>
        </div>

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px' }}>
           <div style={{ background: 'linear-gradient(145deg, rgba(var(--fg-rgb),0.05), rgba(var(--fg-rgb),0.01))', border: '1px solid rgba(var(--fg-rgb),0.1)', borderRadius: '32px', padding: '60px 40px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '40px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px', alignItems: 'center' }}>
                 <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, color: 'var(--fg)' }}>For Colleges</h2>
                 <p style={{ fontSize: '1.1rem', color: 'var(--fg-muted)', lineHeight: 1.6, margin: 0 }}>
                    We provide institutional oversight. Approve new clubs, monitor ongoing events, and ensure that all campus activities adhere to college policies—all from a single dashboard.
                 </p>
              </div>
              
              <div style={{ height: '1px', background: 'rgba(var(--fg-rgb),0.1)' }} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px', alignItems: 'center' }}>
                 <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, color: 'var(--fg)' }}>For Clubs</h2>
                 <p style={{ fontSize: '1.1rem', color: 'var(--fg-muted)', lineHeight: 1.6, margin: 0 }}>
                    We provide powerful tools to manage memberships, host events, track attendance via QR codes, and issue digital certificates instantly upon event completion.
                 </p>
              </div>

              <div style={{ height: '1px', background: 'rgba(var(--fg-rgb),0.1)' }} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px', alignItems: 'center' }}>
                 <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, color: 'var(--fg)' }}>For Students</h2>
                 <p style={{ fontSize: '1.1rem', color: 'var(--fg-muted)', lineHeight: 1.6, margin: 0 }}>
                    We provide a centralized discovery platform. Never miss an opportunity to learn, network, or just have fun. All your tickets and certificates live securely in your EventLynk wallet.
                 </p>
              </div>

           </div>
        </div>
      </section>

      <section style={{ padding: '80px 24px 120px', textAlign: 'center' }}>
         <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '24px' }}>Ready to transform your campus?</h2>
         <Link href="/signup" style={{ display: 'inline-block', padding: '16px 40px', background: 'var(--primary)', color: 'var(--fg)', borderRadius: '30px', fontWeight: 'bold', fontSize: '1.1rem', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 10px 30px rgba(109, 40, 217, 0.4)', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            Get EventLynk for your College
         </Link>
      </section>

      <PublicFooter />
    </div>
  );
}
