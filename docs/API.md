# Clipo REST API Documentation

Base URL: `http://localhost:8080`  
API Prefix: `/api/v1`

All JSON responses follow a consistent envelope:
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "errors": null,
  "timestamp": "2026-12-03T10:00:00Z"
}
```

## Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Register a new user (`name`, `email`, `password`, `confirmPassword`). Returns `201 Created` + JWT.
- `POST /api/v1/auth/login` — Authenticate (`email`, `password`, `rememberMe`). Returns `200 OK` + JWT.
- `POST /api/v1/auth/logout` — Blacklists the current JWT until its expiration.
- `GET /api/v1/auth/me` — Returns current authenticated user profile.
- `PATCH /api/v1/auth/me` — Updates `name`, `company`, `timezone`, `emailNotifications`, `weeklyDigest`.
- `POST /api/v1/auth/change-password` — Updates password after verifying `currentPassword`.
- `DELETE /api/v1/auth/me` — Permanently deletes account after verifying `password`.
- `POST /api/v1/auth/forgot-password` — Generates a 30-minute reset token for the account email.
- `POST /api/v1/auth/reset-password` — Completes reset with `token` and `newPassword`.

## URL Management (`/api/v1/links`)
- `POST /api/v1/links` — Creates a short link (`originalUrl`, optional `customAlias`, `title`, `expiresAt`, `campaignId`, `tagIds`).
- `GET /api/v1/links` — Paginated list supporting `search`, `status` (`ALL|ACTIVE|DISABLED|EXPIRED`), `campaignId`, `tagId`, `page`, `size`, `sortBy`, `sortDir`.
- `GET /api/v1/links/{id}` — Retrieves owned link details.
- `PUT /api/v1/links/{id}` — Updates destination URL, title, custom alias, expiration, campaign, and tags.
- `PATCH /api/v1/links/{id}/status` — Toggles status (`ACTIVE` or `DISABLED`).
- `DELETE /api/v1/links/{id}` — Deletes owned link and evicts cache.

## Public Redirection
- `GET /{shortCode}` — Unauthenticated HTTP `302 Found` redirect to destination URL, recording a `ClickEvent`. Returns `404` if unknown or `410` if disabled/expired.

## Analytics (`/api/v1/analytics`)
Query parameters supported on analytics endpoints: `range` (`24h`, `7d`, `30d`, `90d`, `custom`), `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`).
- `GET /api/v1/analytics/dashboard` — Workspace summary metrics, time series, monthly traffic, distributions, top & recent links.
- `GET /api/v1/analytics/notifications` — Expiring link alerts and click milestones.
- `GET /api/v1/analytics/links/{id}` — Full analytics overview + all breakdowns for a link.
- `GET /api/v1/analytics/links/{id}/clicks` — Time-series clicks.
- `GET /api/v1/analytics/links/{id}/devices` — Device distribution.
- `GET /api/v1/analytics/links/{id}/countries` — Country distribution.
- `GET /api/v1/analytics/links/{id}/referrers` — Referrer distribution.

## QR Codes (`/api/v1/qr-codes`)
- `POST /api/v1/qr-codes` — Generates and saves a ZXing PNG QR code (`linkId`, `foregroundColor`, `backgroundColor`, `size`).
- `GET /api/v1/qr-codes` — Lists user's QR codes.
- `GET /api/v1/qr-codes/{id}` — Gets QR code metadata and Base64 preview.
- `GET /api/v1/qr-codes/{id}/download` — Streams `image/png` file attachment.
- `DELETE /api/v1/qr-codes/{id}` — Deletes saved QR code record.

## Campaigns (`/api/v1/campaigns`)
- `POST /api/v1/campaigns` — Creates a campaign (`name`, `description`).
- `GET /api/v1/campaigns` — Lists user campaigns with link counts and combined clicks.
- `GET /api/v1/campaigns/{id}` — Gets campaign details including assigned links.
- `PUT /api/v1/campaigns/{id}` — Updates campaign.
- `DELETE /api/v1/campaigns/{id}` — Deletes campaign (unassigns links without deleting them).

## Tags (`/api/v1/tags`)
- `POST /api/v1/tags` — Creates a tag (`name`, `color`).
- `GET /api/v1/tags` — Lists user tags with link counts.
- `PATCH /api/v1/tags/{id}` — Updates tag name/color.
- `DELETE /api/v1/tags/{id}` — Deletes tag.
