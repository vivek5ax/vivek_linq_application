import Link from 'next/link';

export default function PublicFooter() {
    return (
        <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 24px', textAlign: 'center', backgroundColor: 'var(--bg)', color: 'var(--fg)', position: 'relative', zIndex: 10 }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ textAlign: 'left' }}>
                    <div style={{ fontFamily: 'var(--font-outfit)', fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: '8px' }}>EventLynk</div>
                    <div style={{ color: 'var(--fg-muted)', fontSize: '0.8rem' }}>© {new Date().getFullYear()} EventLynk College Event Ecosystem.<br/>All rights reserved.</div>
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
                    <Link href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Privacy Policy</Link>
                    <Link href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Terms of Service</Link>
                    <Link href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Contact Support</Link>
                    <Link href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Brand Guidelines</Link>
                </div>
            </div>
        </footer>
    );
}
