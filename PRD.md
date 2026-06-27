# linq: College-Club-Event Infrastructure Platform
*(Internal Product & Vision Document)*

---

## 1. What is linq? (One-Line Definition)
**linq** is a college-first digital infrastructure where verified colleges, clubs, and students manage events, registrations, attendance, and communication in one unified system.
It is not an event listing app.
It is operational infrastructure.

---

## 2. Core Problem linq Solves

**Current Reality in Colleges**
*   Events scattered across WhatsApp, Google Forms, Instagram
*   No official place to see:
    *   all clubs of a college
    *   all events (past & upcoming)
*   Fake or inflated registrations
*   Attendance chaos at venue
*   Manual permission letters
*   No structured data
*   Inter-college events are painful to manage
*   Club history resets every year

**Why Existing Platforms Fall Short**
Platforms like Student Tribe, Unstop, Devfolio:
*   Focus on discovery, not execution
*   Treat colleges as metadata, not authorities
*   Weak club verification
*   Self-reported attendance
*   No institutional control layer

---

## 3. Vision of linq
To become the default digital layer that colleges and clubs already try to manage manually—but with legitimacy, structure, and clarity.

---

## 4. Platform Philosophy (Very Important)
*   **College-first**, not platform-first
*   **Human-in-the-loop** where reality demands it
*   Minimal friction, maximum order
*   Visibility ≠ permission
*   Trust is layered, not assumed

---

## 5. Hierarchical Structure
```text
linq
 └── College
      └── Club
           └── Event
                └── Registration
                     └── Attendance
```
Nothing exists independently.

---

## 6. User Roles

**Platform Level**
*   Platform Admin

**College Level**
*   College Admin (official authority)

**Club Level**
*   Club Admin (student leader)
*   Club Member (QR scanning access)

**Student Level**
*   Student (same college)
*   Student (other college)

---

## 7. College Registration & Governance

**College Onboarding**
*   College registers once
*   Verified via:
    *   Official college email domain
    *   OR faculty/admin endorsement
    *   OR official document

**College Powers**
*   Create / approve clubs
*   Assign students as club admins
*   Suspend clubs or events if policies violated
*   View institutional dashboards & reports

⚠️ *College cannot edit club event content — only govern.*

---

## 8. Clubs (Persistent Identity)
Each club has a dedicated profile page:

**Club Profile Includes**
*   Club name, logo, banner
*   Club description & mission
*   Faculty coordinator (optional)
*   Club members & roles (President, Secretary, etc.)
*   Events organized by the club (chronological)
    *   Upcoming events
    *   Past events

*This preserves institutional memory across batches.*

---

## 9. Event Creation (By Clubs)

**Step 1: Event Details**
*   Title, description
*   Date, time, venue
*   Poster / promotional assets

**Step 2: Event Scope (Critical Feature)**
Clubs must choose one:
*   🔒 **College-Only Event**
    *   Visible to everyone
    *   Only same college students can register
    *   Other college students → view only
*   🌍 **Global / Inter-College Event**
    *   Visible to all
    *   Students from any college can register
*(Scope is enforced by the system.)*

**Step 3: Registration Form (Fully Customizable)**
Clubs decide required fields.
*   **Same College Students:** Name, Roll number, Branch, Contact details
*   **Other College Students:** Name, College name, Contact details (no roll/branch unless explicitly required)

**Step 4: Event Page = Living Page**
*   Clubs can post:
    *   Updates
    *   Announcements
    *   Schedule changes
    *   Additional promo material
*   Registered users get notifications
*   Emergency broadcast supported
*Event page stays active until completion.*

---

## 10. Event Discovery Logic
*   All colleges, clubs, and events are visible to all students.
*   **Default view:** Shows events from user’s own college first.
*   **User can switch to:** All colleges, All events.
*(Visibility does not imply registration rights.)*

---

## 11. Registration & QR System
**After Registration**
*   User receives a unique QR code.
*   QR encodes:
    *   Event ID
    *   User ID
    *   College
    *   Minimal necessary info
*(QR ≠ self check-in.)*

---

## 12. Attendance Verification (Core USP)

**Who Can Verify**
*   Only authorized club members
*   Role-restricted access
*   Rate limited
*   All scans logged

**Attendance Status (Graded)**
*   Attended
*   Partially attended
*   Registered but absent

*Attendance is human verified on ground. linq does not pretend tech can replace physical reality.*

---

## 13. Optional Participation Proof (Advanced)
*(Non-mandatory, used for workshops / certifications)*
*   In-event poll / quiz / feedback
*   Used to upgrade:
    *   “present” → “participated”

*No surveillance. No forced checks.*

---

## 14. Data Handling & Privacy

**Data Visibility Rules**
*   Same college events: Roll number & branch allowed
*   Other college participants: Only name, college, contact
*   No unnecessary data exposure

**Data Ownership**
*   Club → operational event data
*   College → institutional summaries
*   linq → anonymized analytics only
*(Ethical, audit-friendly design.)*

---

## 15. Exports & Permissions
**Clubs can:**
*   Download attendance sheets
*   Export participant lists
*   Generate permission-ready formats

**Colleges can:**
*   View consolidated reports
*   Audit clubs & events easily

---

## 16. Additional Strategic Features (Agreed, Not MVP Critical)
1.  **College Calendar Sync:** Approved events appear in college calendar; Export / embed option.
2.  **Event Approval States:** Draft → Submitted → Approved → Live → Completed.
3.  **Club Continuity Mode:** Handover logs, Templates, Alumni advisors (read only).
4.  **Inter-College Co-Hosted Events:** Multiple clubs, shared dashboard, Unified attendance.
5.  **College Reputation Dashboard (Internal):** Event activity, Participation metrics, No public rankings.
6.  **Emergency Broadcast:** Venue change, Delay, Cancellation.
7.  **Office Bearer Verification Badges:** President / Secretary / Coordinator (Verified by college or previous admin).
8.  **Alumni View Mode (Future):** View club growth, Sponsor / mentor, No admin power.

---

## 17. What linq Intentionally Does NOT Do
*   No social feed
*   No chat system
*   No heavy AI
*   No facial recognition
*   No gamification spam
*Restraint = trust.*

---

## 18. Monetization Model

**Free (Always)**
*   College registration
*   Club creation
*   Event listing
*   Organic visibility
*   QR attendance
*   Basic exports

**Paid (Optional)**
1.  **College Pro Tools:** Advanced analytics, Official reports, Priority verification (₹5k–₹25k / year / college).
2.  **Event Promotion:** All events visible by default. Paid = amplification only (Examples: Campus boost, Inter-college spotlight, Fest promotion).
3.  **Ticketing Fees (Later):** % cut on paid events.

*Students never pay to exist.*

---

## 19. Key USPs (Compared to Existing Platforms)
*   **USP 1: College-First Architecture** - Colleges are root entities, not tags.
*   **USP 2: Verified Club Authority** - Clubs act officially, not informally.
*   **USP 3: Organizer-Verified Attendance** - No self check-in nonsense.
*   **USP 4: Event Scope Control** - College-only vs global enforced by system.
*   **USP 5: Living Event Pages** - Continuous updates + notifications.
*   **USP 6: Institution-Ready Data** - Permission friendly, structured exports.
*   **USP 7: Human-in-the-Loop Design** - Reality aligned, judge trusted.

---

## 20. Known Limitations (Accepted)
*   QR sharing possible → mitigated via logs
*   Attendance requires humans → intentional
*   College onboarding effort → one-time cost
*Not flaws. Trade-offs.*

---

## 21. Final Positioning Statement
**linq** is the unified digital infrastructure where colleges, clubs, and students manage events with legitimacy, control, and clarity — all in one place.
