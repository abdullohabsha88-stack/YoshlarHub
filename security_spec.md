# YoshlarHub Security Specification & Payload TDD

## 1. Data Invariants
1. **Authentication Gate**: Unauthenticated guests (`request.auth == null`) have zero read or write access to any Firestore collection.
2. **PII Isolation**: User profile documents (`/users/{userId}` containing email, age, district, CV, and private flags) and `/users/{userId}/notifications` are readable only by the owning UID (`request.auth.uid == userId`) or a verified Admin.
3. **Anti-Self-Privilege Escalation**: Non-admin users cannot set `role: 'admin'`, `blocked: true`, or write to `/admins` or `/catalogOverrides`.
4. **Youth & Minor Protection**: Users with `age < 18` must have `isMinor == true`, `role == 'minor'`, and `hidePrivateContacts == true`, and are blocked in Firestore rules from creating `'Investor qidiryapman'` collaboration requests.
5. **Immutable Ownership & Temporal Integrity**: `authorUid`/`applicantUid`/`senderUid`/`userUid`/`reporterUid` must match `request.auth.uid` on create and remain immutable on update. `createdAt` and `updatedAt` must equal `request.time`.
6. **Terminal State Protection**: Job applications, grant applications, mentorship requests, collaborations, and safety reports start in initial status (`'Yuborildi'` / `'Kutilmoqda'` / `'Yangi'`) and can only advance status via verified Admins (or the owning employer for their job applications).
7. **Employer Vacancy Integrity**: Only users with `employer` or `admin` role can create `/jobs/{jobId}` documents with `employerUid == request.auth.uid` and `isDemo == false`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated List**: `getDocs(collection(db, 'startups'))` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: User A reads `/users/{userB}` -> `PERMISSION_DENIED`.
3. **Self-Admin Escalation on Create**: User creates `/users/{uid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
4. **Self-Admin Escalation on Update**: User updates `/users/{uid}` changing `role` to `'admin'` or `blocked` to `false` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Startup create payload includes ghost field `verifiedByAdmin: true` -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
6. **Unverified Email Spoof**: Request with admin email string but `email_verified == false` -> `PERMISSION_DENIED`.
7. **Owner UID Spoofing**: User A creates `/startups/{id}` with `authorUid: userB` -> `PERMISSION_DENIED`.
8. **Minor Financial Collaboration Bypass**: User with `isMinor == true` submits `/collaborations/{id}` with `inquiryType: 'Investor qidiryapman'` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Startup create with `createdAt: '2020-01-01'` instead of server timestamp `request.time` -> `PERMISSION_DENIED`.
10. **Status Shortcutting**: User submits `/grantApplications/{id}` with `status: 'Qabul qilindi'` -> `PERMISSION_DENIED`.
11. **Oversized ID / Resource Exhaustion**: Write to `/startups/${'a'.repeat(300)}` or string exceeding `maxLength` -> `PERMISSION_DENIED`.
12. **Pending Startup Scraping**: Non-admin lists or reads another user's `status: 'rejected'` startup -> `PERMISSION_DENIED`.
