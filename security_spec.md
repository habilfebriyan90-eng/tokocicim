# Security Specification — TOKO CICIM Firestore Rules

## 1. Data Invariants
1. **Testimoni (`/testimoni/{testimoniId}`)**:
   - Anyone (no login required) can read (`get`, `list`) and `create` a testimonial.
   - `nama` must be a non-empty string with length 1–30.
   - `rating` must be an integer (`rating is int`) between 1 and 5 inclusive.
   - `pesan` must be a non-empty string with length 1–300.
   - `createdAt` must equal `request.time` (serverTimestamp).
   - No extra/shadow fields allowed (`keys().hasOnly(...)`).
   - Updates are forbidden for non-admins; only verified admins can delete spam testimonials.
2. **Products (`/products/{productId}`)**:
   - Publicly readable (`get`, `list`) so visitors see the real-time pricelist immediately.
   - Only verified admins (`isAdmin()` with `request.auth.token.email_verified == true` or existence in `/admins/{uid}`) can `create`, `update`, or `delete`.
   - `id` must match path `productId` and valid ID regex `^[a-zA-Z0-9_\-]+$` (max 80).
   - `plans` must be a list of at most 60 map items.
   - `category` must match the allowed enum list.
   - `updatedAt` must equal `request.time`.
3. **Admins (`/admins/{uid}`)**:
   - Never readable/writable by public users.
   - Only bootstrapped admin (`habilfebriyan90@gmail.com` with `email_verified == true`) can manage admin records.
4. **Connection Test (`/test/connection`)**:
   - Read-only `get` for startup connectivity check.

## 2. "Dirty Dozen" Malicious Payloads (All Must Fail with PERMISSION_DENIED)
1. Testimonial with `nama` longer than 30 chars.
2. Testimonial with `pesan` longer than 300 chars.
3. Testimonial with `rating: 6` or `rating: 0` or `rating: 4.5` (float).
4. Testimonial with spoofed `createdAt` (client timestamp != `request.time`).
5. Testimonial with extra shadow field `{ isAdmin: true }`.
6. Testimonial `update` by anonymous visitor.
7. Testimonial `delete` by anonymous visitor.
8. Product `create` by unauthenticated visitor.
9. Product `update` by unverified email claiming admin email (`email_verified: false`).
10. Product with `id` containing slashes or > 128 chars (ID poisoning).
11. Product with `plans` list exceeding 60 items (resource exhaustion).
12. Privilege escalation: unauthenticated user creating `/admins/{uid}`.
