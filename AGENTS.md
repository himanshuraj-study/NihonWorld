# Working in NihonWorld

These instructions apply throughout the repository. Read [the PRD](docs/requirements/PRD.md) and [roadmap](docs/ROADMAP.md) before planning work. Follow the owner's latest explicit decisions. Record changes to requirements and flag conflicts. Keep proposals marked as open until approved.

## Before editing

1. Inspect Git status, the current branch, relevant files and local instructions. Preserve unrelated edits.
2. Identify the issue, goal, scope, affected files, acceptance criteria, tests, excluded changes and expected handoff. Use GitHub Issues for feature work.
3. Ask before changing scope or starting a major implementation phase. Documentation approval alone does not authorize application development. Complete design and technical review before scaffolding.

## Implementation

- For learner-facing additions, use a beginner-friendly sequence, verified sources, worked examples, purposeful illustrations and polished accessible layouts. Identify estimates and distinguish independent study materials from official exam guidance.

- Use a feature branch for each scoped change after the initial commit. Keep changes small and independently reviewable. Create folders only when needed.
- Explain commands, paths, purpose and expected results in plain language. Verify compatibility, licensing and current free-tier limits before adopting a dependency or service. Obtain approval before incurring costs.
- Use stable content IDs and shared lesson, question and progress services. Keep curriculum independent of maps and NPCs. Verify Japanese content, pronunciation, stroke data and asset rights. Use original or appropriately licensed assets.
- Start with dummy accounts and mock AI. Keep secrets server-side and out of Git. Never process real passwords through mock login. Require real authentication and access controls before public deployment.
- Track mistakes and schedule reviews without AI. Send only relevant context on request. Keep core lessons, ordinary NPC interactions and duels usable without AI.
- Respect the PRD exclusions. Do not implement locked courses, billing or unapproved multiplayer modes.

## Verification and handoff

Run relevant checks for each change. For documentation, check links, scope coverage and Git status. For code, cover normal, failure and boundary cases with appropriate unit, component, API and end-to-end tests. Include keyboard, responsive and multi-device checks where relevant.

Review the diff and new files for unintended changes, secrets and personal data. Report changed paths, checks and outcomes, skipped tests, unresolved decisions and next steps. Never claim unrun tests passed. Wait for review before the first commit. Use meaningful incremental commits, pull requests and automated checks for subsequent work.
