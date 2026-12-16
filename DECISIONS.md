# Decisions

## D001: Mobile web first

- Status: accepted
- Decision: build a mobile-first web/PWA prototype before an APK.
- Rationale: the core risk is source quality and opportunity analysis, not native UI. A web prototype is faster to inspect and can share a future backend.

## D002: Guangdong-wide scope, IT-first with high-potential exceptions

- Status: accepted
- Decision: monitor Guangdong broadly; prioritize IT/digital opportunities, while allowing sectors with strong outlook, policy continuity, and concrete demand into the opportunity pool.
- Rationale: software skills should be an advantage, not a hard exclusion.

## D003: Old phone excluded

- Status: accepted
- Decision: the old phone is not part of the system architecture or deployment assumptions.

## D004: Evidence before opportunity claims

- Status: accepted
- Decision: source facts, inference, and next action must be separate. A policy signal is not a guaranteed earning opportunity.

## D005: Polling safety boundary

- Status: accepted
- Decision: polling is authorized only for personal, low-frequency, minimal collection within the site's accessible public surface. The system must never bypass technical protections, interfere with normal operation, collect non-public or sensitive information, or perform unauthorized secondary use. It must preserve original source evidence, stop on challenge, denial, rate limit, or unclear access policy, and never turn failed or incomplete coverage into “no update”.
- Rationale: personal use and non-commercial intent do not authorize circumvention, excessive access, sensitive-data collection, public mirroring, redistribution, model training, or prohibited reuse.

## D006: Personal-learning source use accepted

- Status: accepted
- Decision: the user accepts personal-learning use of the two public Guangdong source columns, without public reposting, commercial use, mirroring, or prohibited secondary use. One-time and future low-frequency access remains subject to D005, the source-specific HTTPS allowlist, serial request spacing, and stop-on-denial/challenge/rate-limit rules.
