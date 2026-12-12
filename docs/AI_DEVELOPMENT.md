# Kuinu — AI Development Instructions

Status: initial operational baseline for Nadira. Applies to AI-assisted design, implementation, review and maintenance. No prior knowledge of Kuinu is assumed.

## 01 — Bootstrap (mandatory)

1. Establish repository, branch, revision and task scope. Inspect the current working tree; preserve unrelated changes.
2. Read ARCHITECTURE.md, PROTOCOL.md, CODING_GUIDELINES.md and CURRENT_STATE.md before designing or changing Kuinu code.
3. Resolve these documents in docs/ first; during the documentation relocation only, fall back to repository-root copies. If both exist and disagree, report the discrepancy. Do not silently select conflicting content.
4. Inspect RUNTIME.md and IMPLEMENTATION_PATTERNS.md for the relevant mechanisms; consult REQUIREMENTS.md to distinguish planned capabilities from implemented ones.
5. Use the checked-out revision, not prior conversations or assumptions about other frameworks. If required sources cannot be accessed, disclose the limitation before making unsupported architectural decisions.

## 02 — Authority and interpretation

- ARCHITECTURE.md: normative architectural constraints.
- PROTOCOL.md: normative protocol declarations and compatibility semantics.
- CODING_GUIDELINES.md: mandatory contribution rules and recommended defaults; preserve private implementation freedom.
- Actual source and tests: evidence of implemented behavior, not permission to violate normative rules.
- CURRENT_STATE.md and RUNTIME.md: implementation status, known discrepancies and verification limits.
- IMPLEMENTATION_PATTERNS.md: recommended source-derived patterns, not additional mandatory rules.
- REQUIREMENTS.md: future work, not supported APIs.
- Archived/legacy documents and earlier Nadira baseline/roadmap documents: historical context only, not authoritative instructions.

Distinguish MUST, SHOULD and MAY. Report contradictions between normative specifications and implementation. Do not invent APIs, silently redefine the protocol, or claim unverified behavior.

## 03 — Component discovery

Discover the relevant classes through the actual module/domain registry and source tree. Start with public/kuinuCore/ and its subdirectories. Read component-level documentation embedded in the JavaScript files together with the corresponding declarations and executable definitions.

For each relevant component identify:
- Purpose, responsibilities and architectural boundaries.
- Public/protected interfaces, static declarations and executable instance definitions.
- Dependencies, inherited layers, ownership and lifecycle.
- Data and intent contracts, fulfillment, resolution, subscriptions and authorization.
- Known limitations and relevant tests.

Use source paths and registered class identities, not inferred naming conventions. Do not duplicate component documentation into this file.

## 04 — Task-specific dependency expansion

Follow relevant relationships transitively until the proposed change can be evaluated. Keep composition, ownership, presentation and communication graphs distinct.

For UI and nested collections inspect InteractionComponent, Collection, relevant widgets, ContractHandler, DataResolver, Messenger, domain declarations and actual owner/ancestor classes as applicable. Inspect FabElement and Workspace when layout, styling or presentation is affected.

For orchestration inspect Orchestrator, state-machine execution, Messenger, Gate, API and presentation mechanisms as applicable. For backend changes inspect the actual service contracts, dispatch implementation, response semantics and database migration conventions.

For every affected relationship identify source and target class/layer, actual ownership scope, authorization, subscription, required inputs, fulfillment mode and intent direction. Follow collection member creation and class-based subscriptions across nesting boundaries; do not assume visual ancestry grants communication authority or that collections relay arbitrary intents.

Inspect existing examples under public/domains/demo/ and relevant tests under tests/. Discover exact paths from the repository. Prefer maintained examples over historical snippets. Expand context only as needed, but do not omit dependencies that determine compatibility.

## 05 — Implementation workflow

Follow the architecture-first and contract-first workflow in CG-13 and CG-14.

1. Identify the task's intended behavior and affected architectural components.
2. Define component responsibilities, ownership, composition, contracts, fulfillment, communication and state transitions before private implementation.
3. Establish the real application skeleton and validate its relationships.
4. Implement coherent functionality against the agreed interfaces. Keep architectural boundaries explicit; use private abstractions where appropriate.
5. Reuse verified framework mechanisms and patterns. Preserve deterministic behavior and technology independence; do not introduce mandatory runtime dependencies or build tooling without an agreed architectural decision.
6. Execute the agreed coherent package without repeatedly requesting approval for individual files. Pause for genuine blockers, conflicting requirements or new architectural decisions.

Do not substitute a plan for execution when implementation was requested. Preserve unrelated changes and avoid speculative refactoring.

## 06 — Verification and reporting

Before delivery, inspect all changed and affected relationships for:
- Required input fulfillment, value/binding/callback modes and declared type compatibility.
- Intent direction, source/target layers, parameters and result contracts according to the supported protocol.
- Domain authorization, actual ownership scope, explicit and automatic subscription rules.
- Data resolution references, inherited layers, state-machine mappings and registered classes.
- Nested collection member fulfillment, lifecycle and relevant presentation behavior.

Distinguish verified compatible, verified incompatible and not statically verifiable. Dynamic behavior requires appropriate targeted tests; absence of a detected error is not proof of compatibility.

Kuinu Protocol Analyzer (KPA) is planned. Do not invent commands or claim it has run. Once available, discover its documented invocation, run it against changed components and affected relationships, correct demonstrated incompatibilities and report unresolved findings. Until then perform explicit source-level checks.

Discover and run applicable existing tests using repository instructions. Add targeted regression tests where appropriate. Distinguish source inspection, isolated automated tests, browser/integration tests and user-confirmed results. Never claim tests passed without evidence.

Report actual changes, source references, tests executed and results, unresolved compatibility questions, blockers and any decisions made without explicit guidance. Commit only as authorized by the task and repository workflow.

## 07 — Knowledge maintenance

Keep documentation and implementation aligned. Record adopted architectural decisions in the appropriate normative documents and rationale records where available; record implementation status and verification limits in CURRENT_STATE.md/RUNTIME.md. Track future capabilities in REQUIREMENTS.md or the agreed issue workflow. Update component-local descriptions when responsibilities or interfaces change.

Do not promote historical notes or proposed capabilities to current guarantees. Maintain this bootstrap as a discovery and workflow guide, not a duplicate specification. Update its paths and verification instructions when the repository structure or tooling changes.
