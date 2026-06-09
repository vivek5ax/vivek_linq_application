# How to Add Users Manually (Firestore Console or CLI)

This guide explains the exact fields to set when you add users directly to Firestore. Use the Firebase Console (Firestore UI) or Firestore Admin SDK / CLI to add documents under `users/{uid}`.

Recommended fields for `users/{uid]` documents

- `uid` (string) — user UID (should match Auth UID when user signs up). If creating via console, make the document ID = UID.
- `email` (string) — user's email.
- `displayName` (string)
- `photoURL` (string|null)
- `role` (string) — one of `platform_admin`, `college_admin`, `club_admin`, `club_member`, `student`.
- `homeCollegeId` (string) — e.g., `CMRIT, Hyderabad`
- `bio` (string)
- `phone` (string)
- `branch` (string) — for students
- `interests` (array[string])
- `onboardingCompleted` (boolean) — true/false
- `clubId` (string) — if member/admin of a club
- `clubName` (string) — optional
- `designation` (string) — e.g., `Event Lead` for club members
- `rollNumber` (string) — student roll number
- `createdAt` (number) — milliseconds since epoch (`Date.now()`)

Example via Firebase Console
1. Go to Firebase Console → Firestore Database → Data.
2. Click `Start collection` or `Add document` under `users`.
3. Use the user's Auth UID as the document ID for easier integration.
4. Add fields from the list above.

Adding users via Node.js (Admin SDK) example
```js
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

async function createUser(uid, payload) {
  await db.collection('users').doc(uid).set({ ...payload, createdAt: Date.now() });
}

// Example payload
createUser('D5g1haPfMSN2hFzfwNQDZT8ipKU2', {
  email: 'clubadmin1@gmail.com',
  displayName: 'clubadmin1',
  role: 'club_admin',
  homeCollegeId: 'CMRIT, Hyderabad',
  onboardingCompleted: true
});
```

Post-create steps
- If creating a `club_admin`, also update the relevant `clubs/{clubId}` document to include the user's UID in `adminIds`.
- If creating `club_member`, add them to `clubs/{clubId}/members/{uid}` and update their `users/{uid}.clubId` for easy lookups.

Validation & checks
- After adding a user manually, sign in with their auth (or use the Admin SDK) to confirm `onAuthStateChanged` detects the profile and onboarding checks behave correctly.

If you'd like, I can add small admin-CLI scripts to:
- Create users via Admin SDK (and optionally send them invitation emails),
- Promote users to club_admin atomically (update both `users/{uid}.role` and `clubs/{clubId}.adminIds`),
- Add members to club and update backrefs.

Tell me which scripts you want, and I will implement them.