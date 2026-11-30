# Security Specification — The Antiquarian Folio

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`books`, `bookmarks`, `readingHistory`) is strictly private to the authenticated owner (`request.auth.uid == userId`).
2. Every subcollection document requires `ownerId == request.auth.uid` on create and enforces `ownerId` immutability on update.
3. No document ID may exceed 128 characters or contain characters outside `^[a-zA-Z0-9_-]+$`.
4. All strings enforce strict `.size()` upper bounds, and all numeric counters (`totalPages`, `currentPage`, `pagesRead`) enforce finite non-negative integer/number bounds.
5. `createdAt` and `updatedAt` timestamps must match `request.time`, preventing client clock forgery; `createdAt` is immutable on update.
6. Large PDF binaries are never stored in Firestore documents; only bounded metadata and storage references are stored.

## 2. Adversarial "Dirty Dozen" Payloads
1. Cross-user read on `/users/victim_uid` by `attacker_uid` -> PERMISSION_DENIED.
2. Cross-user list on `/users/victim_uid/books` by `attacker_uid` -> PERMISSION_DENIED.
3. Identity spoofing on create: `/users/attacker_uid/books/b1` with `ownerId: "victim_uid"` -> PERMISSION_DENIED.
4. Shadow field injection on create: `/users/attacker_uid` with `isAdmin: true` -> PERMISSION_DENIED.
5. Shadow field injection on update: updating `currentPage` alongside `role: "admin"` -> PERMISSION_DENIED.
6. Poisoned oversized document ID (> 128 chars or slashes) -> PERMISSION_DENIED.
7. Oversized title (> 200 chars) on `UserBook` -> PERMISSION_DENIED.
8. Negative `totalPages` or `currentPage < 0` -> PERMISSION_DENIED.
9. Client-forged `createdAt` timestamp not equal to `request.time` -> PERMISSION_DENIED.
10. Mutating immutable `createdAt` or `uid` on update -> PERMISSION_DENIED.
11. Unauthenticated read or write to any `/users/{userId}` path -> PERMISSION_DENIED.
12. Storing oversized binary blob (> 250KB) in `coverImage` -> PERMISSION_DENIED.
