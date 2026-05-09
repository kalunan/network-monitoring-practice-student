# Student Guide

This practice lab is for learning how network monitoring evidence connects to application behavior. Your job is not only to spot suspicious activity, but to explain how the code and trust decisions made that activity possible.

## Learning Goals

By the end of this exercise, you should be able to:

- identify likely initial access from logs and flow evidence
- map observed behavior to MITRE ATT&CK
- explain likely lateral movement between network segments
- identify basic command-and-control behavior
- recommend containment actions grounded in the evidence
- make small code changes that reduce exposure

## What You Should Inspect

1. Read the app routes in `src/`.
2. Review the seeded users and hosts in `src/db.js`.
3. Examine every file in `artifacts/`.
4. Run the tests to understand the intended insecure baseline.
5. Interact with the endpoints using curl, Postman, or your own scripts.

## Required Deliverables

Submit the following:

1. A short incident summary describing the most likely attacker path.
2. A completed ATT&CK mapping using `artifacts/attack-mapping-worksheet.md`.
3. A short containment recommendation with immediate and next-step actions.
4. One or two targeted code or detection improvements.
5. Evidence references that cite the specific log lines, alerts, or flows you used.

## Suggested Workflow

1. Start the app and confirm the seeded behavior.
2. Identify the first suspicious external event.
3. Trace what internal systems were touched after that event.
4. Decide which actions represent initial access, lateral movement, and command and control.
5. Explain which route or trust assumption enabled each step.
6. Make limited changes that reduce the risk without redesigning the whole app.

## Questions to Answer

- Which account was most likely used first, and why?
- Which artifact best supports your claim about initial access?
- What evidence suggests movement from a less trusted segment to a more trusted one?
- What makes the callback traffic look like command and control rather than normal telemetry?
- Which code change gives the highest-value fix with the smallest scope?
- What containment action would you take first if this were a real incident?

## Guardrails

- Keep the app local only.
- Do not add external services.
- Do not remove the exercise evidence files.
- Keep your fixes small and explain their impact.

## Submission Tip

A strong answer ties together:

- the code path
- the log or flow evidence
- the ATT&CK technique or tactic
- the containment or hardening decision
