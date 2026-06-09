# LINQ Database Change Specification (Finalized Version)

## Purpose

This document defines the finalized Firestore database structure and ownership model for LINQ.

The goal is to:

* Establish College as the highest authority.
* Allow only College Admins to create Clubs.
* Automatically link Club Admins to their assigned Clubs during onboarding.
* Support Event Approval Workflow.
* Improve Analytics Readiness.
* Improve Security.
* Support future scalability without major schema redesign.

---

# Ownership Hierarchy

```text
College
   ↓
Club
   ↓
Event
   ↓
Student
```

Rules:

1. Only College Admins can create Clubs.
2. Club Admins cannot create Clubs.
3. College Admin assigns Club Admin Email during Club creation.
4. Club Admin registers using the assigned email.
5. System automatically grants Club Admin privileges.
6. Club Admin manages Events.
7. Club Members assist in Event operations.
8. Students register and attend Events.

---

# Collection Structure

```text
colleges
users
clubs
events
notifications
```

---

# colleges Collection

Document ID

Use generated Firestore ID.

Example:

```text
college_001
```

Fields

```json
{
  "id": "college_001",
  "name": "CMRIT Hyderabad",
  "createdAt": 1769427898085
}
```

Notes

* Never use college name as document ID.
* Store name separately.

---

# users Collection

Document ID

Firebase UID

Example:

```text
users/{uid}
```

Base Fields

```json
{
  "uid": "",
  "displayName": "",
  "email": "",
  "phone": "",
  "photoURL": "",
  "bio": "",
  "homeCollegeId": "",
  "role": "",
  "createdAt": 0,
  "onboardingCompleted": true,
  "interests": []
}
```

---

## Student

```json
{
  "role": "student",
  "branch": "",
  "rollNumber": ""
}
```

---

## College Admin

```json
{
  "role": "college_admin",
  "branch": ""
}
```

---

## Club Admin

IMPORTANT

Add clubId.

```json
{
  "role": "club_admin",
  "clubId": "club_001",
  "clubName": "GDG CMRIT"
}
```

---

## Club Member

```json
{
  "role": "club_member",
  "clubId": "club_001",
  "designation": "Event Lead"
}
```

---

# users/{uid}/certificates

Certificate history.

```json
{
  "certificateId": "",
  "eventId": "",
  "eventTitle": "",
  "generatedAt": 0,
  "certificateURL": ""
}
```

---

# users/{uid}/registrations

Student registration history.

```json
{
  "eventId": "",
  "eventTitle": "",
  "registeredAt": 0,
  "attended": false
}
```

Purpose:

Fast student dashboard queries.

---

# clubs Collection

Document ID

Firestore generated.

Fields

```json
{
  "name": "",
  "description": "",
  "logoURL": "",
  "collegeId": "",
  "createdAt": 0,

  "createdBy": "",

  "clubAdminEmail": "",
  "clubAdminUid": "",

  "approvalStatus": "ACTIVE",

  "adminIds": [],

  "socialMedia": {
    "instagram": "",
    "linkedin": "",
    "twitter": "",
    "website": ""
  }
}
```

Notes

createdBy

= College Admin UID

clubAdminEmail

Assigned by College Admin

clubAdminUid

Filled automatically when Club Admin registers

adminIds

Contains Club Admin UID and future co-admins

---

# clubs/{clubId}/whitelisted_emails

Purpose

Club member onboarding.

```json
{
  "email": "",
  "role": "Event Lead",
  "addedBy": "",
  "addedAt": 0,
  "clubId": ""
}
```

---

# clubs/{clubId}/members

```json
{
  "uid": "",
  "name": "",
  "email": "",
  "designation": "",
  "joinedAt": 0
}
```

Purpose

Quick member listing.

---

# events Collection

Document ID

Firestore generated.

Fields

```json
{
  "title": "",
  "description": "",
  "posterURL": "",

  "clubId": "",
  "collegeId": "",

  "createdBy": "",

  "venue": "",

  "scope": "COLLEGE_ONLY",

  "category": "WORKSHOP",

  "startTime": 0,
  "endTime": 0,

  "createdAt": 0,

  "approvalStatus": "PENDING",

  "eventStatus": "DRAFT",

  "registrationCount": 0,
  "attendeeCount": 0,

  "feedbackCount": 0,

  "averageRating": 0
}
```

---

# approvalStatus

Possible values

```text
PENDING
APPROVED
REJECTED
```

Meaning

Approval by College.

---

# eventStatus

Possible values

```text
DRAFT
UPCOMING
ONGOING
COMPLETED
CANCELLED
```

Meaning

Event lifecycle.

---

# category

Possible values

```text
WORKSHOP
HACKATHON
SEMINAR
TECHNICAL
CULTURAL
SPORTS
WEBINAR
OTHER
```

---

# events/{eventId}/registrations

Document ID

Student UID

```json
{
  "userId": "",
  "userName": "",
  "userEmail": "",

  "userCollegeId": "",
  "userBranch": "",

  "registeredAt": 0,

  "status": "REGISTERED",

  "attended": false,

  "attendedAt": null
}
```

Notes

Attendance managed only by Club Admin or authorized Club Members.

Students cannot modify attendance.

---

# events/{eventId}/feedback

Document ID

Student UID

```json
{
  "userId": "",
  "userName": "",
  "rating": 5,
  "comment": "",
  "createdAt": 0
}
```

One feedback per student.

---

# events/{eventId}/announcements

```json
{
  "title": "",
  "message": "",
  "authorId": "",
  "createdAt": 0
}
```

Purpose

Live event updates.

---

# notifications Collection

```json
{
  "title": "",
  "message": "",
  "targetType": "USER",

  "targetId": "",

  "createdBy": "",
  "createdAt": 0,

  "isRead": false
}
```

targetType

```text
USER
CLUB
COLLEGE
GLOBAL
```

---

# Event Approval Flow

```text
Club Admin
    ↓
Create Event
    ↓
approvalStatus = PENDING
    ↓
College Admin Review
    ↓
APPROVED / REJECTED
    ↓
Published
```

---

# Attendance Flow

```text
Student Registers
      ↓
QR Generated
      ↓
QR Scanned
      ↓
Attendance Marked
      ↓
Certificate Eligible
```

---

# Certificate Eligibility Rule

Certificate generated only when

```text
attended == true
```

No attendance

No certificate

---

# Analytics Fields

Event document maintains:

registrationCount

attendeeCount

feedbackCount

averageRating

Purpose:

Avoid expensive aggregations.

Update via Cloud Functions or Firestore Transactions.

---

# Migration Summary

Required Changes

1. Add clubId to club_admin users.
2. Add createdBy to clubs.
3. Add clubAdminEmail to clubs.
4. Add clubAdminUid to clubs.
5. Replace status with:

   * approvalStatus
   * eventStatus
6. Add category to events.
7. Add analytics counters.
8. Restrict attendance updates to admins only.
9. Restrict event creation to club admins and authorized club members.
10. Stop using college name as Firestore document ID.

```
```
