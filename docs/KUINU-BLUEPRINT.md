# Kuinu Blueprint — engineering handover

Discover the authoritative engineering guidance with `node tools/kpa/analyze.mjs --describe kuinuBlueprint`. The structural schema is `tools/blueprint/blueprint.schema.json`.

Keep assignment Blueprints under `blueprints/`, versioned in Git. Validate with `node tools/blueprint/validate.mjs <file>`. Validation covers structure, internal references and selected authority constraints; it does not establish repository registration, protocol compatibility, actual authorization or runtime correctness.

## Standard execution prompt

Read AGENTS.md and execute Implement & Verify using the approved Kuinu Blueprint at `<blueprint-path>`. Execution is authorized within its declared scope. Validate the Blueprint, reconcile its baseline and registered participants, apply the Academy and KPA throughout engineering, preserve approved decisions, validate proposed elements and complete open elements within scope. Return consequential unapproved choices to Design. Deliver the working solution with verification evidence and explicit limitations.

## Revision and design decisions

A consequential unapproved choice returns to Design with a decision request containing an ID, Blueprint revision, affected participant and declaration path, requested delta, rationale, impact, alternatives and required approval. Do not implement the requested evolution until approved. Record approval and update the Blueprint revision, authority, affected requirements and acceptance criteria together. Preserve prior Git history and invalidate affected evidence.

The human visual projection must derive from the same Blueprint; it is not an independent specification. A projection implementation is pending.
