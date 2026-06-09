'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchMyClub } from '@/lib/club-utils';
import { Club, EventScope } from '@/types';
import Navbar from '@/components/Navbar';
import { useModal } from '@/components/ui/ModalProvider';
import { addDoc, collection, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function CreateEventPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { showAlert } = useModal();

    const [club, setClub] = useState<Club | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        subject: '',
        description: '',
        scope: 'COLLEGE_ONLY' as EventScope,
        category: 'WORKSHOP',
        startDate: '',
        startTime: '',
        endDate: '',
        endTime: '',
        venue: '',
        posterURL: ''
    });

    useEffect(() => {
        if (!user) return;
        fetchMyClub(user.uid).then((c) => {
            if (!c) {
                showAlert({ title: "No Club Found", message: "You need to register a club first.", type: "warning" });
                router.push('/home');
                return;
            }
            setClub(c);
            setLoading(false);
        });
    }, [user, router, showAlert]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        if (!club || !user) return;

        // Basic Validation
        if (!formData.title || !formData.subject || !formData.startDate || !formData.venue) {
            showAlert({ title: "Missing Fields", message: "Please fill all required fields.", type: "warning" });
            return;
        }

        setSaving(true);

        try {
            // Construct Timestamps
            const startTimestamp = new Date(`${formData.startDate}T${formData.startTime}`).getTime();
            const endTimestamp = new Date(`${formData.endDate}T${formData.endTime}`).getTime();

            const eventData = {
                clubId: club.id,
                collegeId: club.collegeId,
                title: formData.title,
                subject: formData.subject,
                description: formData.description,
                scope: formData.scope,
                category: formData.category,
                startTime: startTimestamp,
                endTime: endTimestamp,
                venue: formData.venue,
                posterURL: formData.posterURL,
                createdBy: user.uid,
                createdAt: Date.now(),
                approvalStatus: 'PENDING',
                eventStatus: 'DRAFT',
                registrationCount: 0,
                attendeeCount: 0,
                feedbackCount: 0,
                averageRating: 0
            };

            const eventRef = await addDoc(collection(db, 'events'), eventData);
            
            // Add to user's conductedEvents
            await updateDoc(doc(db, 'users', user.uid), {
                conductedEvents: arrayUnion({
                    id: eventRef.id,
                    title: formData.title,
                    posterURL: formData.posterURL || ''
                })
            });

            router.push('/home');

        } catch (error) {
            console.error("Error creating event:", error);
            showAlert({ title: "Error", message: "Failed to create event.", type: "error" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;

    // Removed inline inputStyle in favor of global .input-fld

    const labelStyle = {
        display: 'block',
        fontSize: '0.9rem',
        fontWeight: '600',
        color: 'rgba(var(--fg-rgb),0.7)'
    };

    return (
        <div className="form-page" style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--fg)', fontFamily: 'var(--font-inter)' }}>
            <Navbar />
            <div className="form-shell" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px', paddingTop: '40px', paddingBottom: '80px' }}>

                <div className="form-card mobile-compact-card" style={{ background: 'rgba(var(--fg-rgb),0.02)', border: '1px solid rgba(var(--fg-rgb),0.05)', borderRadius: '24px', padding: '40px' }}>

                    <h1 className="mobile-text-md" style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '10px' }}>Host New Event</h1>
                    <p style={{ opacity: 0.6, marginBottom: '40px' }}>Organization: <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>{club?.name}</span></p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* Title & Subject */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div>
                                <label style={labelStyle}>Event Title *</label>
                                <input name="title" className="input-fld" style={{ marginTop: '8px' }} placeholder="e.g. Hackathon 2026" onChange={handleChange} value={formData.title} />
                            </div>
                            <div>
                                <label style={labelStyle}>Subject (Short Aim) *</label>
                                <input name="subject" className="input-fld" style={{ marginTop: '8px' }} placeholder="e.g. A 24-hour coding sprint to build innovative AI solutions" onChange={handleChange} value={formData.subject} maxLength={100} />
                            </div>
                        </div>

                        {/* Scope & Venue */}
                        <div className="form-grid-2 mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            <div>
                                <label style={labelStyle}>Scope</label>
                                <select name="scope" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.scope}>
                                    <option value="COLLEGE_ONLY">College Only</option>
                                    <option value="GLOBAL">Global (All Colleges)</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Category</label>
                                <select name="category" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.category}>
                                    <option value="WORKSHOP">Workshop</option>
                                    <option value="HACKATHON">Hackathon</option>
                                    <option value="SEMINAR">Seminar</option>
                                    <option value="TECHNICAL">Technical</option>
                                    <option value="CULTURAL">Cultural</option>
                                    <option value="SPORTS">Sports</option>
                                    <option value="WEBINAR">Webinar</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Venue *</label>
                                <input name="venue" className="input-fld" style={{ marginTop: '8px' }} placeholder="e.g. Auditorium" onChange={handleChange} value={formData.venue} />
                            </div>
                        </div>

                        {/* Date & Time */}
                        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div>
                                <label style={labelStyle}>Start Date *</label>
                                <input name="startDate" type="date" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.startDate} />
                            </div>
                            <div>
                                <label style={labelStyle}>Start Time *</label>
                                <input name="startTime" type="time" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.startTime} />
                            </div>
                        </div>

                        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div>
                                <label style={labelStyle}>End Date</label>
                                <input name="endDate" type="date" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.endDate} />
                            </div>
                            <div>
                                <label style={labelStyle}>End Time</label>
                                <input name="endTime" type="time" className="input-fld" style={{ marginTop: '8px' }} onChange={handleChange} value={formData.endTime} />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label style={labelStyle}>Description</label>
                            <textarea name="description" className="input-fld" style={{ minHeight: '120px', resize: 'vertical', marginTop: '8px' }} placeholder="Event details..." onChange={handleChange} value={formData.description} />
                        </div>

                        {/* Poster */}
                        <div>
                            <label style={labelStyle}>Poster Image URL</label>
                            <input name="posterURL" className="input-fld" style={{ marginTop: '8px' }} placeholder="https://..." onChange={handleChange} value={formData.posterURL} />
                            <p style={{ fontSize: '0.8rem', opacity: 0.5, marginTop: '8px' }}>Paste a link to an image. If left blank, a random cover will be assigned.</p>
                        </div>

                        {/* Actions */}
                        <div className="form-actions" style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                            <button onClick={handleSubmit} disabled={saving} style={{ padding: '14px 32px', background: '#3b82f6', color: 'var(--fg)', borderRadius: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer', flex: 1, opacity: saving ? 0.7 : 1 }}>
                                {saving ? 'Creating Event...' : 'Publish Event'}
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
