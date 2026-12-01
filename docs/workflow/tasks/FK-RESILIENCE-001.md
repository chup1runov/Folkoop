# FK-RESILIENCE-001 — International access resilience
Date: 2026-12-01. Status: specification recorded; implementation not started in this task.
Authority: owner approved the direction in November and asked to preserve public-safe decisions on 1 December. This task authorizes documentation preservation, not infrastructure activation.

## Context
- [ADR-004](../../architecture/adr/ADR-004-international-access-resilience.md) and [international cooperative direction](../../strategy/INTERNATIONAL_COOPERATIVE_DIRECTION_20261201.md).
- [AGENTS](../../../AGENTS.md), [Foundation Charter](../../FOUNDATION_CHARTER.md), [Master Plan](../../MASTER_PLAN_20261004.md), [FREE_ONLY](../../FREE_ONLY.md), [trust/identity architecture](../../architecture/TRUST_IDENTITY_WEB4_ARCHITECTURE.md).
- Read the actual Auth, PWA, network, build, privacy and release-gate files at the checked revision before implementation. This record was prepared against main 3a0bb76c78235bac40a90abc6e9a7ef95a213a25; package.json reports 0.41.0 at that baseline. Historical November specification must not freeze old version numbers or build paths.
- [FK-CF-001](FK-CF-001.md), [FK-CF-002](FK-CF-002.md) and the existing [wiki](../../wiki/index.md) preserve earlier Cloudflare/Pages and Auth work. These are historical records, not a new verification of live service availability. Reuse rather than duplicate work.
- Preserve existing no-loss, Web3/Web4, P0 and human pilot commitments. R0–R3 here are resilience workstream phases, not a replacement for the master-plan priority numbering.

## Requirements and acceptance (all pending runtime verification)

| ID | Check | Requirement and test |
| --- | --- | --- |
| FK-RESILIENCE-001-R01 | C01 | Read-only inventory at exact revision: verify real official origins, provider terms/free quotas, build fingerprints, Auth/API/storage dependencies, applicable pilot gates and distinct failure domains; no fictional endpoints. |
| FK-RESILIENCE-001-R02 | C02 | Test loss of one frontend/domain/CDN in an isolated client. Verify approved alternate HTTPS frontend, key routes/assets and clear user-facing fallback guidance. Do not count two names sharing a failed dependency as independent service. |
| FK-RESILIENCE-001-R03 | C03 | Test no network and blocked/unavailable Auth/API in a test environment. Cached permitted public material and local drafts remain accessible where supported; remote actions never falsely succeed; draft is visibly unsent and user chooses when to submit. |
| FK-RESILIENCE-001-R04 | C04 | Test update, cache fingerprint, old clients, origin isolation, logout/account closure, invalid redirects/manifest and least-privilege storage. No credential cross-origin copying, unsafe private caches or security relaxation. |
| FK-RESILIENCE-001-R05 | C05 | Verify recoverability on synthetic data and a prior release: separate frontend rollback from database restore, verify costs/free limits and record actual/target RTO/RPO and limitations. No destructive production test. |
| FK-RESILIENCE-001-R06 | C06 | Existing tests, build audit, regression of core features including City/Center/Mura and projects/messages; 11 locales and RTL, keyboard and physical iPhone/VoiceOver acceptance separately. Human translation and device checks not replaced by automation. |
| FK-RESILIENCE-001-R07 | C07 | Evaluate independent access incl. onion and authenticated endpoint metadata; specify security, lifecycle, cost, legal and operational gates before any deployment. Validate bad signature/expired or unapproved endpoint in isolated tests if pursued. |
| FK-RESILIENCE-001-R08 | C08 | Study portable export, stable identities, selected ActivityPub/public federation, optional public-artifact IPFS and later P2P/local-first; verify in synthetic scope only with explicit permissions, deletion, moderation and cross-node authority design before activation. |

## Plan and gates
- T01 — R0: compare current code, release records and actual reachability; record unknowns and nonpublic operational facts only in appropriate private storage. No changes.
- T02 — R1: propose a small free change/test plan for R02–R04; use test isolation, preserve auth/privacy and source-of-truth semantics. Implement only after scoped authorization.
- T03 — R1: recovery and regression evidence for R05–R06, with actual rollback plan and evidence by tested revision.
- T04 — R2: separate design and approval for alternate access and signed endpoint discovery (R07); no live service or private operating details in public docs.
- T05 — R3: export/federation/immutable-public-artifact research and isolated prototype (R08); no automatic synchronization of private records or licence change.

Each task reports test method, result, relevant version, scope and remaining risk. Do not infer a live endpoint from a guessed name or a passing build. Country-specific observations must not expose people or be represented as universal reachability. Preserve prior source material and report self-review vs independent review separately.

## Risk, constraints and next action
Budget 0 SEK until explicitly changed; no new account, billing, paid DNS/VPS, migration, production deployment, Google OAuth activation, broad registration, member capital or payment work is authorized here. Existing approved services must not be deleted or repurposed. No credentials, real participant data, exact backup locations, private network inventory or operational secrets in public state/evidence. Follow the [workflow](../README.md).

Next: start T01 as a read-only audit of current implementation and existing evidence. Then propose the smallest free, non-disruptive scoped implementation. A missing provider/account/approval or unsafe zero-cost route is a blocker, not a reason to bypass policy. All runtime checks not run at this documentation checkpoint; no independent review or live geography verification claimed.
