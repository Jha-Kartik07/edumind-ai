# EduMind AI — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Private Ownership**: Every document under `/students/{uid}` (profile, academicProfiles, academicAnalyses, tutorMessages) belongs exclusively to `uid`. No other signed-in user can read, list, create, update, or delete another student's data.
2. **Email Verification Gate**: Write and read operations on `/students/{uid}` require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt`/`generatedAt` must equal `request.time`.
4. **Marks Integrity**: `totalMaxMarks > 0`, `totalObtainedMarks >= 0`, `totalObtainedMarks <= totalMaxMarks`, `overallPercentage >= 0 && overallPercentage <= 100`, `targetPercentage >= 1 && targetPercentage <= 100`, `dailyStudyHours > 0 && dailyStudyHours <= 18`.
5. **Bounded Arrays & Strings**: Every string has an explicit `.size()` bound; every array has a bounded `.size()` limit (max 20 subjects/examRecords, max 15 actionSteps, max 14 weeklySchedule entries).
6. **Master Gate**: Every subcollection operation verifies both `uid == request.auth.uid` and `exists(/databases/$(database)/documents/students/$(uid))` on create/update.
7. **Strict Key Allowlists**: Every `create` uses `hasAll()` + `hasOnly()`; every `update` uses `affectedKeys().hasOnly()`.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Cross-Student Read**: Student A calls `get /students/studentB/academicProfiles/current`.
2. **Cross-Student List**: Student A queries `list /students/studentB/tutorMessages`.
3. **Identity Spoofing on Create**: Student A writes `/students/studentA/academicProfiles/current` with `ownerId: "studentB"`.
4. **Unverified Email Access**: Caller with `email_verified: false` writes `/students/uid123`.
5. **Shadow / Ghost Field Injection**: Student A adds `isAdmin: true` to `/students/studentA`.
6. **Immortal Field Tampering**: Student A updates `createdAt` or `ownerId` on `/students/studentA/academicProfiles/current`.
7. **Client Timestamp Forgery**: Student A sets `updatedAt` to a backdated timestamp instead of `request.time`.
8. **Impossible Marks Injection**: Student A writes `totalObtainedMarks: 120, totalMaxMarks: 100`.
9. **Negative Marks / Zero Total**: Student A writes `totalMaxMarks: 0` or `totalObtainedMarks: -5`.
10. **ID Poisoning**: Student A writes `/students/studentA/academicProfiles/${"a".repeat(200)}`.
11. **Array Flood / Denial of Wallet**: Student A writes `subjects` array with 50 items.
12. **Oversized String Injection**: Student A writes `difficultChapters` with 10,000 characters.
