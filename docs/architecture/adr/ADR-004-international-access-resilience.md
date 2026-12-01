# ADR-004 — International access resilience and portability

Date: 2026-12-01.
Status: **ACCEPTED DIRECTION; implementation and activation remain gated.**
Basis: the owner requested international access resilience and endorsed a phased Folkoop Resilience specification on 2026-11-10; public-safe preservation requested on 2026-12-01.
Related: [Foundation Charter](../../FOUNDATION_CHARTER.md), [ADR-003](ADR-003-sdcf-web3-web4-layers.md), [trust/identity architecture](../TRUST_IDENTITY_WEB4_ARCHITECTURE.md), [free-only policy](../../FREE_ONLY.md), [implementation task](../../workflow/tasks/FK-RESILIENCE-001.md).

## Decision and scope

International availability, recoverability and data portability are enduring architectural requirements, not a promise of universal access or an assertion of a shipped capability. Design FOLKOOP so loss of a single provider, domain or service need not destroy the whole project. Preserve one coherent FOLKOOP product and the current functional scope. Progress incrementally, without displacing privacy, safety, first-contact, human pilot or other existing release gates.

Separate four availability claims: (1) public app shell and static assets, (2) authenticated service (Auth, API, database, storage), (3) recoverability and lawful portability of data and releases, (4) independent community/network operation. Proving one does not prove the others.

Absolute unblockability is impossible: all endpoints or networks may be restricted, legal requirements can differ, and complete disconnection prevents remote synchronization. No guarantee that the platform is reachable in every country, that every account survives loss of its home node, or that a user can install the app for the first time while disconnected.

## Architecture, alternatives and sequencing

| Concern | Direction / candidate | Limit |
| --- | --- | --- |
| Domain/DNS/TLS/IP or CDN failure, provider withdrawal | Multiple owner-approved official access origins with genuinely distinct failure domains; reproducible static deployment | Multiple names on one provider are not independent; shared dependencies and national network outages remain |
| Frontend vs Auth/API/storage | Preserve existing PWA and operational PostgreSQL/Supabase source of truth initially; distinguish service health and local mode | A frontend copy does not restore an unavailable shared backend or identity provider |
| PWA and mobile distribution | Independent web access and installable PWA; previously cached permitted assets, clearly marked local drafts | Browser origin/scope isolation; no new remote messages or confirmed writes when offline |
| Data or service loss | Reproducible releases, least-privilege encrypted backups where lawful, restore drills, documented RTO/RPO (targets vs measurements) | Free limits, restore time and data loss must be verified; no claim of automatic failover |
| Alternate access | Evaluate a Tor onion service as a separately authorized research/deployment track | Requires reliable hosting, operational and legal review; Tor itself may be unavailable |
| Verified access origins | Begin with a reviewed manual official address list; later evaluate signed, versioned, expiring endpoint metadata and key rotation/revocation | Do not redirect credentials or trust an endpoint merely because it responds |
| Network independence | Portable export before deeper federation; later allowlisted independent nodes and ActivityPub-style interoperability for appropriate public social objects | ActivityPub does not provide whole-account migration, private chat/project replication or economic consistency automatically |
| Public artifacts | Evaluate content-addressed distribution (e.g. IPFS) for explicitly authorized public artifacts only | Persistence/deletion, gateway availability, integrity and licence constraints remain |
| Complete network disconnection | Local access to permitted material and drafts | No global communication without a channel |

Do not build a replacement application, require peer-to-peer or a wallet for ordinary use, or turn the project into a general-purpose proxy/VPN. Evaluate future peer-to-peer/local-first approaches against concrete needs and the actual scope of cooperation. IPv6 and CDN proxying may be useful deployment options but are neither invisibility nor an independent uptime guarantee. No VPS, domain purchase, paid plan or account-quota workaround is approved.

## Safety and authorization invariants

- Only owner-approved official origins with verified HTTPS and explicitly permitted redirects; no open redirect, silent credential transfer or wildcard relaxation of CSP/CORS/redirect policy. A change of origin can require a new login. Never transfer tokens, cookies or origin-local storage to an untrusted site.
- Preserve server-side authentication/admission, RLS, explicit participant consent, account closure and moderation. Do not treat an alternative route as a bypass of authorization, sanctions, lawful restrictions or provider conditions.
- Keep shared PWA cache free of private API responses, credentials and messages unless a separately reviewed design explicitly permits safe storage. Distinguish unsent drafts from acknowledged server writes. No hidden or automatic publication after a reconnect. Never advertise existing chat as end-to-end encrypted without evidence.
- Preserve 11 languages, RTL, accessible mobile navigation, read-only Mura, all four origins and existing user functions. No fabricated participants, service health, tests or outcomes.
- Minimize telemetry; country/provider measurements need consent, a safe method, date, and sample limits. One successful access attempt is not evidence for a whole country. Do not expose vulnerable participants or collect unnecessary network identifiers. Keep detailed operational inventories, credentials, incident details, backup locations, security keys and non-public endpoints out of public Git history.
- Private objects and member registers are not federated by default; separate identity, authority, correction/deletion, revocation, dispute/moderation and cross-border transfer review. Use stable IDs and versioned contracts for portability. Do not place personal data, private chats, protected materials or information requiring reliable deletion in public immutable storage.
- The [proprietary rights notice](../../../LICENSE) remains controlling. Interoperability, export and federation can be designed without relicensing. Independent operation, mirroring or a replacement official service origin requires the rights holder's applicable express permission; no implied licence grant.

## Phases and acceptance

**R0 — inventory and scope (now, documentation/read-only):** identify exact code revision, authorized origins and dependencies; distinguish historical deployment records from current live tests. Review free tier/terms, existing Auth/Privacy/launch gates and failure domains. No production changes. The [existing Cloudflare task](../../workflow/tasks/FK-CF-001.md) contains historical deployment evidence; do not duplicate already implemented hosting work or assume it proves present availability.

**R1 — minimum free resilience (after a scoped implementation decision):** test independent official frontend access, real backend failure and degraded UI, PWA cache/upgrade and explicit unsent draft handling, safe status/recovery guidance and a feasible backup/restore plan. Prove a safe return to a previous release in a test environment, define data recovery separately. Use the actual build commands at the tested revision. No destructive production experiments.

**R2 — independent access and recovery research:** design alternate access, trusted endpoint metadata, controlled recovery, backup verification and provider portability; compare ordinary alternatives before any deployment. Tor, additional providers and signed manifests require explicit design, security, cost and activation review.

**R3 — portable cooperation and federation:** follow the existing trust/identity architecture. Start with portability and a synthetic allowlisted federation trial involving two independent test operators; public opt-in objects only. Review moderation, authorization, privacy, conflict resolution, identity and lifecycle. Assess IPFS/public artifact distribution separately, only where rights and retention permit. No production federation, independent mirror, immutable personal data or distributed financial ledger is authorized here.

A phase is complete only with evidence for the relevant component and acceptance checks, not because this ADR exists. [FK-RESILIENCE-001](../../workflow/tasks/FK-RESILIENCE-001.md) retains the next concrete task and test matrix. Set measurable recovery objectives when there is a tested baseline. No new spend or legal/governance activation is authorized.

## Context and supersession

This ADR adds an explicit resilience requirement to ADR-003's retained federation/portability work. It does not replace the Foundation Charter, existing execution priorities, privacy contracts, no-loss IDs, rights notice or the organizational strategy. It is not a statement of current uptime, successful geographic testing, legal clearance, operational redundancy or active onion/IPFS/federation services.
