# Roles and Permissions

This document explains the roles used in the Linq application, what each role can do, and how role transitions (approvals) are expected to work.

Roles (stored on `users/{uid}.role`):

- `platform_admin`
  - Global superuser. Can read and write all collections, create/delete colleges, and perform any action across the system.
  - Use-case: system operator or service account.

- `college_admin`
  - University/college-level admin. Can manage colleges they represent (as enforced by server rules) and approve club admins for clubs in their college.
  - Can create clubs for their college or approve club admin requests (see approval flow below).

- `club_admin`
  - Administrator for a single club (or multiple clubs if their UID appears in multiple `clubs` documents `adminIds`).
  - Can create events for their club, manage event registrations, mark attendance, post announcements, and manage club members and whitelist entries.
  - Should be assigned by a `college_admin` (approval flow described below) or by platform_admin.

- `club_member`
  - Members of a club with limited privileges: can view club events, respond to invites, create team requests, and in some cases create announcements per rules.
  - Club members are typically added by `club_admin` or invited/whitelisted via `clubs/{clubId}/whitelisted_emails`.

- `student`
  - Regular users who can register for events, provide feedback, and download certificates issued to them.

Summary of key permissions (enforced by `firestore.rules`):
- `users/{uid}`: user can read; only the user (or platform admin where rules allow) can write their own profile.
- `users/{uid}/certificates`: writable by club admins and platform admin per rules.
- `users/{uid}/registrations`: user or platform admin can write.
- `colleges/{id}`: readable by all, creation by authenticated users, update/delete by platform admin.
- `clubs/{clubId}`: readable by all, create by authenticated user, update by club admin or platform admin, delete by platform admin.
- `clubs/{clubId}/whitelisted_emails`: read publicly, write by club admin or platform admin.
- `events/{eventId}`: readable by all, create by authenticated users, updates by various roles (attendeeCount allowed to be incremented by registration flows), delete by platform or club admins.
- `events/{eventId}/registrations`: create by users registering themselves; updates by authenticated users (or admins per rule simplifications).
- `events/{eventId}/feedback`: write only by the feedback owner (document id = userId); admins or owner can read.


# Approval and membership flows

Below are recommended, enforced flows to ensure correctness and auditability.

1) How `club_admin` is approved by `college_admin` (recommended flow):

- Approach A (manual approval via UI / console):
  - `college_admin` reviews a request and sets the user's `users/{uid}.role` to `club_admin`.
  - `college_admin` also updates the relevant `clubs/{clubId}` document to add the user's UID to `adminIds` and optionally sets `adminEmail`.
  - Server rules pick up the `adminIds` membership and permit `club_admin` actions.

- Approach B (request + approval document):
  - User requests role by creating a request doc: `colleges/{collegeId}/club_admin_requests/{requestId}` containing `userId`, `clubId`, `timestamp`, `status: 'PENDING'`.
  - `college_admin` reviews requests, and upon approval sets `users/{uid}.role = 'club_admin'` and updates `clubs/{clubId}.adminIds` to include the user.
  - This approach preserves an audit trail (the request doc).

Implementation notes:
- Prefer Approach B for auditability. The UI will need endpoints to create requests and for college admins to approve/deny.
- The server-side rules should only grant club admin privileges if the user's UID is present in `clubs/{clubId}.adminIds`. Changing `users/{uid].role` alone is insufficient unless `adminIds` is also updated.

2) How `club_member` is added by a `club_admin`:

- The canonical way is for a `club_admin` to add member documents under `clubs/{clubId}/members/{memberId}` and optionally place the email in `clubs/{clubId}/whitelisted_emails/{email}` if pre-approval by email is used.
- Steps:
  1. `club_admin` finds the user (by email or UID) via `users` collection.
  2. `club_admin` adds user's UID to `clubs/{clubId}.memberIds` or creates a member doc in `clubs/{clubId}/members/{uid}` with role info (e.g., `designation`).
  3. Optionally update `users/{uid}` to include `clubId` and/or `designation`.

Security and consistency tips
- Always update `clubs/{clubId}.adminIds` and the user's `users/{uid].role` together as a single logical step (UI should perform both operations in a single transaction or in ordered steps with validation).
- When adding members, update both `clubs/{clubId}/members/{uid}` and `users/{uid}.clubId` so client queries remain efficient.
- Keep `whitelisted_emails` for invite-based workflows: when someone signs up, the signup flow can check `clubs/{clubId}/whitelisted_emails/{email}` to automatically place them in the club or display an invitation flow.


# Example JSON snippets

- Promote user to `club_admin` (update operations):

Patch 1: add to club `adminIds`
```js
// db is Firestore admin or client with rights
const clubRef = db.collection('clubs').doc('5cslTSYBL4esfXpUPUxq');
clubRef.update({ adminIds: firebase.firestore.FieldValue.arrayUnion('D5g1haPfMSN2hFzfwNQDZT8ipKU2') });
```

Patch 2: set user role
```js
const userRef = db.collection('users').doc('D5g1haPfMSN2hFzfwNQDZT8ipKU2');
userRef.update({ role: 'club_admin' });
```

- Add a member to a club
```js
const memberRef = db.collection('clubs').doc('5cslTSYBL4esfXpUPUxq').collection('members').doc('la3NoG2bM2PIY35q7SlAp1Vmn3z1');
memberRef.set({ id: 'la3NoG2bM2PIY35q7SlAp1Vmn3z1', displayName: 'Krish', designation: 'Event Lead', addedAt: Date.now() });

// Also set backref on user
const userRef = db.collection('users').doc('la3NoG2bM2PIY35q7SlAp1Vmn3z1');
userRef.update({ clubId: '5cslTSYBL4esfXpUPUxq' });
```


# Final notes
- The security model enforces admin capabilities by inspecting `clubs/{clubId}.adminIds` and user roles in `users/{uid}`.
- For any automation (approvals, invites), prefer writing small server-side functions (Cloud Functions) that perform role assignment and club updates atomically and log approval actions for audit.

If you want, I can now:
- Create helper cloud functions or admin-CLI scripts to perform the promotion and member-add operations atomically, or
- Add UI endpoints in the app to let `college_admin` approve `club_admin` requests and let `club_admin` add members via the app.

Which would you like next?