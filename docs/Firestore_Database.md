# Firestore Database Structure (Exact Fields as Provided)

## 1. `colleges` Collection

### Document ID: `CMRIT, Hyderabad`

| Field     | Type   |
| --------- | ------ |
| createdAt | int64  |
| id        | string |
| name      | string |

Example:

```json
{
  "createdAt": 1769427898085,
  "id": "CMRIT, Hyderabad",
  "name": "CMRIT, Hyderabad"
}
```

---

### Document ID: `MLRIT, Hyderabad`

Same structure:

```json
{
  "createdAt": "...",
  "id": "MLRIT, Hyderabad",
  "name": "MLRIT, Hyderabad"
}
```

---

# 2. `users` Collection

---

## Club Admin User

### Document ID: `D5g1haPfMSN2hFzfwNQDZT8ipKU2`

| Field               | Type          |
| ------------------- | ------------- |
| bio                 | string        |
| clubName            | string        |
| createdAt           | int64         |
| displayName         | string        |
| email               | string        |
| homeCollegeId       | string        |
| interests           | array<string> |
| onboardingCompleted | boolean       |
| phone               | string        |
| photoURL            | null          |
| role                | string        |
| uid                 | string        |

```json
{
  "bio": "GDG CMRIT club admin",
  "clubName": "GDG CMRIT",
  "createdAt": 1769428216803,
  "displayName": "clubadmin1",
  "email": "clubadmin1@gmail.com",
  "homeCollegeId": "CMRIT, Hyderabad",
  "interests": ["Coding","Gaming"],
  "onboardingCompleted": true,
  "phone": "8976765456",
  "photoURL": null,
  "role": "club_admin",
  "uid": "D5g1haPfMSN2hFzfwNQDZT8ipKU2"
}
```

---

## Club Member User

### Document ID: `la3NoG2bM2PIY35q7SlAp1Vmn3z1`

| Field               | Type          |
| ------------------- | ------------- |
| bio                 | string        |
| clubId              | string        |
| createdAt           | int64         |
| designation         | string        |
| displayName         | string        |
| email               | string        |
| homeCollegeId       | string        |
| interests           | array<string> |
| onboardingCompleted | boolean       |
| phone               | string        |
| photoURL            | null          |
| role                | string        |
| uid                 | string        |

```json
{
  "bio": "Tech Enthusiast",
  "clubId": "5cslTSYBL4esfXpUPUxq",
  "createdAt": 1769428587444,
  "designation": "Event Lead",
  "displayName": "Krish",
  "email": "gdgmember1@gmail.com",
  "homeCollegeId": "CMRIT, Hyderabad",
  "interests": ["Coding","Dance"],
  "onboardingCompleted": true,
  "phone": "9876765456",
  "photoURL": null,
  "role": "club_member",
  "uid": "la3NoG2bM2PIY35q7SlAp1Vmn3z1"
}
```

---

## College Admin User

### Document ID: `ThPcPZKnXibWSd2CtJJllxcG1aH2`

| Field               | Type          |
| ------------------- | ------------- |
| bio                 | string        |
| branch              | string        |
| createdAt           | int64         |
| displayName         | string        |
| email               | string        |
| homeCollegeId       | string        |
| interests           | array<string> |
| onboardingCompleted | boolean       |
| phone               | string        |
| photoURL            | null          |
| role                | string        |
| uid                 | string        |

```json
{
  "bio": "CMRIT Admin",
  "branch": "",
  "createdAt": 1769426373698,
  "displayName": "collegeadmin1",
  "email": "collegeadmin1@gmail.com",
  "homeCollegeId": "CMRIT, Hyderabad",
  "interests": ["Coding","Art","Startups"],
  "onboardingCompleted": true,
  "phone": "6875645436",
  "photoURL": null,
  "role": "college_admin",
  "uid": "ThPcPZKnXibWSd2CtJJllxcG1aH2"
}
```

---

## Student User

### Document ID: `kkbUJub1QQbHBcnd7GZnIHW5Djd2`

| Field               | Type          |
| ------------------- | ------------- |
| bio                 | string        |
| branch              | string        |
| createdAt           | int64         |
| displayName         | string        |
| email               | string        |
| homeCollegeId       | string        |
| interests           | array<string> |
| onboardingCompleted | boolean       |
| phone               | string        |
| photoURL            | null          |
| role                | string        |
| rollNumber          | string        |
| uid                 | string        |

```json
{
  "bio": "Qucik learner",
  "branch": "CSE",
  "createdAt": 1769428823290,
  "displayName": "student1",
  "email": "student1@gmail.com",
  "homeCollegeId": "CMRIT, Hyderabad",
  "interests": ["Debate","Art"],
  "onboardingCompleted": true,
  "phone": "9767876567",
  "photoURL": null,
  "role": "student",
  "rollNumber": "23R01A0501",
  "uid": "kkbUJub1QQbHBcnd7GZnIHW5Djd2"
}
```

---

# 3. `clubs` Collection

### Document ID: `5cslTSYBL4esfXpUPUxq`

| Field       | Type          |
| ----------- | ------------- |
| adminEmail  | string        |
| adminIds    | array<string> |
| collegeId   | string        |
| createdAt   | int64         |
| description | string        |
| logoURL     | string        |
| name        | string        |
| socialMedia | map           |

### socialMedia Map

| Field     | Type   |
| --------- | ------ |
| instagram | string |
| linkedin  | string |
| twitter   | string |
| website   | string |

```json
{
  "adminEmail": "clubadmin1@gmail.com",
  "adminIds": ["D5g1haPfMSN2hFzfwNQDZT8ipKU2"],
  "collegeId": "CMRIT, Hyderabad",
  "createdAt": 1769426852880,
  "description": "GDG CMRIT Hyderabad",
  "logoURL": "...",
  "name": "GDG CMRIT",
  "socialMedia": {
    "instagram": "https://instagram.com/",
    "linkedin": "https://linkedin.com/",
    "twitter": "https://twitter.com/",
    "website": "https://website.com/"
  }
}
```

---

# 4. `clubs/{clubId}/whitelisted_emails` Subcollection

### Document ID: `gdgmember1@gmail.com`

| Field   | Type   |
| ------- | ------ |
| addedAt | int64  |
| addedBy | string |
| clubId  | string |
| email   | string |
| id      | string |
| role    | string |

```json
{
  "addedAt": 1769428401731,
  "addedBy": "D5g1haPfMSN2hFzfwNQDZT8ipKU2",
  "clubId": "5cslTSYBL4esfXpUPUxq",
  "email": "gdgmember1@gmail.com",
  "id": "gdgmember1@gmail.com",
  "role": "Event Lead"
}
```

---

# 5. `events` Collection

### Document ID: `hQVy6ma5oSDeD1WIlYTe`

| Field         | Type   |
| ------------- | ------ |
| attendeeCount | int64  |
| clubId        | string |
| collegeId     | string |
| createdAt     | int64  |
| createdBy     | string |
| description   | string |
| endTime       | int64  |
| posterURL     | string |
| scope         | string |
| startTime     | int64  |
| status        | string |
| title         | string |
| venue         | string |

```json
{
  "attendeeCount": 2,
  "clubId": "5cslTSYBL4esfXpUPUxq",
  "collegeId": "CMRIT, Hyderabad",
  "createdAt": 1780126263885,
  "createdBy": "D5g1haPfMSN2hFzfwNQDZT8ipKU2",
  "description": "...",
  "endTime": 1780183800000,
  "posterURL": "...",
  "scope": "GLOBAL",
  "startTime": 1780198200000,
  "status": "ENDED",
  "title": "Ai Skill For All",
  "venue": "CMRIT Auditorium"
}
```

---

# 6. `events/{eventId}/feedback` Subcollection

### Document Structure

| Field     | Type   |
| --------- | ------ |
| comment   | string |
| createdAt | int64  |
| eventId   | string |
| rating    | int64  |
| userId    | string |
| userName  | string |

```json
{
  "comment": "Amazing Event! Sessions were very Interactive",
  "createdAt": 1780126935612,
  "eventId": "hQVy6ma5oSDeD1WIlYTe",
  "rating": 4,
  "userId": "jLwl3TWkWZTwSEiTyew9iepD7Vr2",
  "userName": "student2"
}
```

---

# 7. `events/{eventId}/registrations` Subcollection

### Document Structure

| Field         | Type    |
| ------------- | ------- |
| attended      | boolean |
| attendedAt    | int64   |
| eventId       | string  |
| registeredAt  | int64   |
| status        | string  |
| userBranch    | string  |
| userCollegeId | string  |
| userEmail     | string  |
| userId        | string  |
| userName      | string  |

```json
{
  "attended": true,
  "attendedAt": 1780126630090,
  "eventId": "hQVy6ma5oSDeD1WIlYTe",
  "registeredAt": 1780126435564,
  "status": "REGISTERED",
  "userBranch": "CSM",
  "userCollegeId": "MLRIT, Hyderabad",
  "userEmail": "student2@gmail.com",
  "userId": "jLwl3TWkWZTwSEiTyew9iepD7Vr2",
  "userName": "student2"
}
```

# Complete Collection Hierarchy

```text
colleges
 ├── CMRIT, Hyderabad
 └── MLRIT, Hyderabad

users
 ├── club_admin
 ├── club_member
 ├── college_admin
 └── student

clubs
 └── 5cslTSYBL4esfXpUPUxq
      └── whitelisted_emails
           └── gdgmember1@gmail.com

events
 └── hQVy6ma5oSDeD1WIlYTe
      ├── registrations
      └── feedback
```

This is the exact schema based only on the fields you provided, without adding any extra fields or assumptions.