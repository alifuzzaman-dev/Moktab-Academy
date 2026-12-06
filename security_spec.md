# MoktabAcademy Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Access Boundaries
1. **Strict Admin Gate (`isAdmin()`)**: Only the verified bootstrapped admin (`alifuzzamannishad@gmail.com` with `email_verified == true`) or a user with a trusted `/admins/{uid}` document can modify live classroom Surah/Ayah, Ustad profile, courses, course pricing, videos, payment approvals, or other students' records.
2. **PII Isolation (Pillar 6)**: User emails, region coordinates, sender wallet numbers, and transaction IDs live exclusively in `/users/{uid}` and `/payments/{paymentId}`. Non-admin users can read ONLY their own `/users/{uid}` and `/payments/{paymentId}` (`ownerUid == request.auth.uid`). Public/classroom `/students/{studentId}` documents contain zero PII.
3. **No Role / Approval Self-Escalation**: During `/users/{uid}` or `/students/{studentId}` creation by a non-admin, `role` MUST be `'student'`, `accessTier` MUST be `'free-preview'`, `approvalStatus` MUST be `'pending'`, and `paymentVerified` MUST NOT be `true`. On `/payments/{paymentId}` create by a non-admin, `status` MUST be `'pending'`.
4. **Immutable Ownership & Timestamps**: `ownerUid`, `uid`, `id`, and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
5. **Terminal Payment Locking**: Once a `/payments/{paymentId}` reaches `'approved'` or `'rejected'`, non-pending records cannot transition again.
6. **Bounded Strings & Arrays**: All strings enforce `.size() <= MAX` and all arrays (`queueIds`, `paidMonths`, `targetStudentIds`, `loggedAyahNumbers`, `stamps`) enforce `.size() <= MAX` plus element type validation.
7. **ID Poisoning Guard**: Every single-document operation (`get`, `create`, `update`, `delete`) enforces `isValidId(docId)` (`^[a-zA-Z0-9_-]+$`, `<= 128`).

## 2. "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)

1. **Identity Spoofing on Payment Creation**: Student A (`uid: "userA"`) creates `/payments/pay1` with `ownerUid: "userB"`.
2. **State Shortcutting on Payment Creation**: Student A creates `/payments/pay2` with `ownerUid: "userA"` and `status: "approved"`.
3. **Self-Privilege Escalation on User Profile Creation**: Student A creates `/users/userA` with `role: "ustad"` or `paymentVerified: true` or `approvalStatus: "approved"`.
4. **Shadow Update / Ghost Field Injection**: Student A updates `/users/userA` adding `"isAdmin": true` or `"paymentVerified": true`.
5. **Unverified Email Admin Spoof**: Attacker signs in with `email: "alifuzzamannishad@gmail.com"` and `email_verified: false` and attempts to write `/courseConfig/default`.
6. **Cross-User PII Read (`get` / `list`)**: Student A tries to `get` `/users/userB` or `list` `/payments` without filtering `ownerUid == "userA"`.
7. **ID Poisoning (Resource Exhaustion)**: Attacker creates `/payments/` with a 200-char or `bad/../../id` document ID.
8. **Value Poisoning / Unbounded String**: Admin or student tries to write a 20,000-char `announcement` to `/classroom/live` or invalid `selectedSurahId: 999`.
9. **Queue Hijack While Locked**: Student A tries to update `queueIds` on `/classroom/live` when `queueLocked == true`, or wipes all items in `queueIds`.
10. **Terminal State Replay on Payment**: Admin attempts to re-update `/payments/payApproved` when `existing().status == "approved"` back to `"pending"`.
11. **Admin Allowlist Self-Insert**: Non-admin student tries to create `/admins/userA`.
12. **Unauthenticated Blanket Read / Write**: Unauthenticated request attempts to read `/users`, `/payments`, or write `/classroom/live`.
