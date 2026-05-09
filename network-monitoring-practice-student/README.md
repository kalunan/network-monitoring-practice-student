# Network Monitoring Practice Lab

This project is an intentionally weak Node.js monitoring portal built for Weeks 10-11 of a network security course. It is designed for local classroom use so students can inspect code, correlate logs and flows, map behavior to MITRE ATT&CK, and make a few targeted hardening changes.

## Coverage

- Week 10: Network Monitoring and Threat Detection
- Week 11: Incident Response for Network Incidents

Students work with:

- application logs
- firewall or proxy logs
- flow summaries
- IDS alerts
- code paths that explain why the activity was allowed

## Stack

- Node.js 20
- Express
- SQLite via `better-sqlite3`
- Cookie sessions

## Safety Notes

- The server refuses to start unless `NODE_ENV=development`.
- The server refuses to bind to anything except `127.0.0.1` or `localhost`.
- All data is fake and reseeded for demos.
- The weak behaviors are intentional. Do not deploy this anywhere public.

## Setup

```bash
npm install
npm run seed
npm start
```

The API starts at `http://127.0.0.1:3100`.

## Demo Accounts

- `analyst.mia / Analyst123!`
- `vendor.jules / Winter2024!`
- `lead.rafa / LeadOps123!`

## Resetting the Lab

```bash
npm run reset
```

## Practice Scenarios

### 1. Initial access through a weak contractor account

Seeded condition:
The vendor account remains active with a predictable password and appears in the portal logs as the first successful external access point.

Expected monitoring task:
Identify the first authenticated event, the source IP, and why the access should be treated as suspicious rather than routine.

### 2. Lateral movement through unrestricted support bundle access

Design flaw:
Any authenticated user can retrieve support bundles for hosts in other network segments.

Expected monitoring task:
Correlate the portal request with internal flow evidence showing movement from the DMZ-facing gateway to an internal application host.

### 3. Command and control through unvalidated HTTPS callbacks

Design flaw:
The agent check-in endpoint treats any HTTPS callback URL as trusted.

Expected monitoring task:
Use the application logs, NetFlow summary, and alert data to explain why the outbound connection looks like beaconing.

## Key Endpoints

- `POST /api/session/login`
- `GET /api/me`
- `GET /api/hosts`
- `GET /api/support/bundles/:hostId`
- `POST /api/agents/checkin`
- `GET /api/agents/checkins`
- `GET /api/artifacts/:name`

## Artifacts

- `artifacts/app.log`
- `artifacts/firewall.log`
- `artifacts/netflow.csv`
- `artifacts/alerts.json`
- `artifacts/attack-mapping-worksheet.md`
- `artifacts/incident-notes.md`


## Tests

```bash
npm test
```

The test suite validates the intended weak baseline so instructors can verify the practice lab before students begin hardening it.
