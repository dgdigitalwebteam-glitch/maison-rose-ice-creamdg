# Maison Rosé Firestore Security Specification

## 1. Data Invariants
1. All product, category, discount, and store settings mutations require a verified administrator (`isAdmin()`).
2. Unauthenticated customers may place orders (`status: "Pending"`) only when passing full schema validation, non-empty `items` array bounds (`1..30`), valid `orderNumber` pattern (`^MR-[A-Z0-9-]+$`), and server timestamps (`request.time`).
3. Customer orders containing PII (`customerName`, `customerPhone`, `customerEmail`, `customerAddress`) cannot be read or listed by other shoppers; reads are strictly scoped to `isAdmin()` or the owning signed-in `userId`.
4. Newsletter subscribers (`subscribers`) and Contact form inquiries (`messages`) are write-only for guests and readable/manageable exclusively by `isAdmin()`.
5. Discount lookups use uppercase coupon codes as document IDs; inactive coupons are never exposed to unauthenticated list queries.
6. Reviews submitted by guests default to `approved: false` and cannot self-approve unless created by `isAdmin()`.
7. All document IDs match `^[a-zA-Z0-9_-]+$` and stay `<= 128` characters.

## 2. Dirty Dozen Adversarial Payloads
1. **Privilege Escalation (Product Create)**: Unauthenticated or non-admin user attempts `POST /products/hack` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection (Order Create)**: Guest adds `{ isAdmin: true, paid: true }` to an order payload -> `PERMISSION_DENIED` (`hasOnly` rejects unknown keys).
3. **Status Shortcutting (Order Create)**: Guest creates an order with `status: "Completed"` instead of `"Pending"` -> `PERMISSION_DENIED`.
4. **Timestamp Forgery (Order Create)**: Guest sets `createdAt` to a past client timestamp -> `PERMISSION_DENIED` (`request.time` enforced).
5. **PII Scraping (Orders List)**: Non-admin unauthenticated client calls `getDocs(collection(db, 'orders'))` -> `PERMISSION_DENIED`.
6. **PII Scraping (Subscribers List)**: Non-admin calls `getDocs(collection(db, 'subscribers'))` -> `PERMISSION_DENIED`.
7. **PII Scraping (Messages List)**: Non-admin calls `getDocs(collection(db, 'messages'))` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating a document with a 300-character or slash/symbol ID -> `PERMISSION_DENIED` (`isValidId`).
9. **Array Bomb (Order Items)**: Submitting 100 items in `order.items` -> `PERMISSION_DENIED` (`items.size() <= 30`).
10. **Email Spoofing (Admin Check)**: Signing in with `dgdigitalwebteam@gmail.com` where `email_verified: false` -> `PERMISSION_DENIED`.
11. **Value Poisoning (Price Negative)**: Creating a product with `price: -20` -> `PERMISSION_DENIED`.
12. **Self-Approved Review**: Guest creates a review with `approved: true` -> `PERMISSION_DENIED`.
