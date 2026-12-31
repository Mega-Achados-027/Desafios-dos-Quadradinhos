# Security Specification — Desafio dos Quadradinhos

## 1. Data Invariants
1. **Single-Owner Private State**: A `users/{userId}` document belongs exclusively to `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's document.
2. **No Collection Enumeration**: `allow list` is permanently denied (`false`) on `/users/{userId}`.
3. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Creation Time**: `uid` and `createdAt` can never be altered after document creation.
5. **Server-Side Temporal Integrity**: `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
6. **Strict Schema & Bounded Sizes**: No shadow/ghost keys allowed (`hasOnly`), string lengths strictly bounded, enum values validated, and arrays/maps strictly size-bounded (`desafiosPersonalizados <= 25`, `progressoDesafios <= 50`, `ritmoPorDesafio <= 50`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/user1` with `auth = null`.
2. **Cross-User Read**: `GET /users/user2` authenticated as `user1`.
3. **Collection List Scraping**: `LIST /users` authenticated as `user1`.
4. **Unverified Email Create**: `CREATE /users/user1` with `email_verified = false`.
5. **Identity Spoofing on Create**: `CREATE /users/user1` where `data.uid = "user2"`.
6. **Shadow/Ghost Field Injection**: `CREATE /users/user1` including extra field `isAdmin: true`.
7. **Client-Forged Timestamp**: `CREATE /users/user1` with client-supplied past `updatedAt` instead of `request.time`.
8. **Invalid Enum Value**: `UPDATE /users/user1` setting `faixaSalarial: "faixa-99"` or `tema: "neon"`.
9. **Immutable Field Tampering**: `UPDATE /users/user1` attempting to modify `createdAt` or `uid`.
10. **Path Variable Poisoning**: `CREATE /users/invalid$id..123` violating `isValidId`.
11. **Oversized Array / Denial of Wallet**: `UPDATE /users/user1` with 26 items in `desafiosPersonalizados` or non-map element `[123]`.
12. **Invalid Reminder Bounds**: `UPDATE /users/user1` with `preferenciasLembrete: { enabled: true, dayOfWeek: 9, time: "19:00" }`.
