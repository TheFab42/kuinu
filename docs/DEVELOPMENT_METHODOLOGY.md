# Kuinu — Application Development Methodology

Applies to human and AI-assisted application development. ARCHITECTURE.md and PROTOCOL.md remain normative; CODING_GUIDELINES.md defines contribution obligations. The methodology develops the whole application through maturity stages rather than completing isolated components one by one. Scale the process to the task; do not repeat already agreed work.

## Primary engineering cycle (AE-07–09)

Idea is an unnumbered starting point, structured or unstructured. Design combines requirements and architectural design (phases 1–2), iterating with the maintainer until agreed. Its handover is the Kuinu Blueprint: AI-optimized JSON and human visual projection; exact schema pending Package 04. Implement & Verify combines executable architecture, functional completion and visual refinement (phases 3–5 implementation activities), with KPA integrated throughout and independent runtime verification. Review & Evolve evaluates acceptance and welcomes new ideas into Design. Academy knowledge flows in both directions; validate contributions before promoting them to authoritative knowledge.

The following five phases are retained maturity disciplines and evidence criteria, not competing collaboration steps or routine approval gates. Explicit implementation scope preserves established contracts; separately authorized contract evolution specifies permitted changes. Consequential unapproved decisions return to Design. See KPA Describe engineeringCycle, creativeEvolution, executionAuthorization and diagnosticWorkflow.

## Phase 1 — Requirements engineering

Transform an unstructured request into an agreed functional scope. Understand the purpose, actors, main user/business flows, information, actions, conditions, states, external integrations, layout and responsive needs, failure scenarios and acceptance criteria. Identify common versus specific elements, opportunities for reuse, and suitable existing implementation patterns. Inspect existing application capabilities where relevant. Do not require users to know Kuinu terminology or prematurely commit to a technical solution.

Distinguish explicit requirements, inferred needs, proposed solutions, assumptions and open questions. Ask focused questions when ambiguity materially affects scope or architecture; otherwise propose reasonable defaults for confirmation. Assign stable requirement IDs where useful and record observable acceptance criteria. Preserve already agreed requirements and skip redundant elicitation.

Exit: agreed functional scope, main flows, shared/specific elements and acceptance criteria.

## Phase 2 — Architectural design

Translate requirements into a concrete, source-grounded implementation concept. Inspect the actual registry, component declarations, patterns and relevant dependencies. Establish the KPA baseline for architectural changes where available.

Provide a compact visualization of the proposed Orchestrators, InteractionComponents, APIs and relevant Workspaces, with nesting/ownership, structural composition and presentation distinguished. Identify existing, reused, extended and new components; give their responsibilities and registered identities where known. Show principal flows with directed, named main intents and data contracts (including value/binding/callback modes where relevant), and main states, actions and transitions for components requiring state machines. Distinguish proposed relationships from verified runtime or KPA evidence. Use a companion table or separate flow view if a single diagram becomes crowded.

Specify the layout, shared versus specific components, external service boundaries, authorization and subscription requirements. Do not introduce an Orchestrator, API or state machine merely to fill a template. Trace requirements to responsible components and planned verification. Resolve consequential architectural choices with the user before implementation.

Exit: agreed component inventory, nesting, responsibilities, main interfaces, flows, states, layout and implementation scope. This is the main architectural approval checkpoint.

## Phase 3 — Executable architecture

Implement the agreed architecture as one coherent delivery step, not a series of per-file approval requests. Create or extend the actual Orchestrators, ICs, APIs, registry entries and necessary Workspace relationships. Establish the main contracts, fulfillment, subscriptions, authorization, state machines, mappings and presentation needed for the principal flows. Use actual framework mechanisms.

Provide minimal identifiable visual placeholders, test buttons for main actions, state indicators, relevant data and actual intent responses where useful. Headless components remain headless; expose test controls through appropriate ICs. Clearly label stubbed service responses and incomplete behavior; never disguise failure or simulated behavior as real integration. The skeleton is the real application structure, not disposable mock components.

Run KPA on the coherent skeleton, compare with baseline, investigate introduced incompatibilities and relevant unknowns, and exercise the main flows with appropriate smoke tests. If execution is unavailable, report that limitation and provide reproducible commands; do not claim the exit criterion has been verified.

Exit: coherent executable architecture, principal flows demonstrated, main interfaces verified within available coverage, outstanding gaps recorded.

## Phase 4 — Functional completion

Expand from main flows and states to all agreed flows and states. Complete data contracts and resolution, intent parameters/results, subscriptions, actions, transitions, guards, business logic, service integration, error handling and recovery. Replace placeholders with real functionality while preserving agreed architecture. Verify acceptance criteria, negative paths, boundary conditions and relevant concurrency/lifecycle behavior. Re-run KPA after architectural changes and before delivery; add targeted tests.

Exit: agreed functionality and failure paths implemented and verified to the extent supported by available tests; remaining limitations explicit.

## Phase 5 — Visual refinement

Complete visualization, styling, responsive layouts, accessibility, interaction feedback and usability. Apply the approved visual language, design roles, presentation patterns and representative specimen where relevant; compare actual rendered states against the agreed design independently of functional and static checks. Resolve material visual decisions in Design before broad rollout; reuse existing approved patterns for narrower refinement. See Academy `visualDesignEngineering` and related concepts. Replace development-only controls where appropriate; retain legitimate diagnostic features deliberately. Preserve protocol behavior and architectural boundaries. Verify responsive and browser behavior, run relevant regression tests and final KPA checks, and update documentation.

Exit: agreed UX and functional acceptance criteria met, verification evidence and outstanding limitations reported.

## Cross-phase rules

- Requirements traceability: for substantial work maintain a lightweight mapping of requirement ID, responsible component/flow, acceptance criterion and verification evidence. This is development documentation, not a runtime protocol extension.
- Contract first: establish interfaces before dependent private implementation. Do not weaken contracts to silence diagnostics.
- Controlled iteration: revisit earlier stages when evidence warrants it. Obtain agreement for material changes to scope or architecture, update affected requirements/contracts and repeat relevant verification. This is not a rigid waterfall.
- Coherent execution: after architectural approval, execute the agreed stage as a package. Internal implementation may involve multiple files or commits; do not equate one delivery step with one giant file or mandatory single commit. Pause for genuine blockers or consequential new decisions.
- Verification evidence: use local KPA execution or the GitHub Actions KPA workflow for the exact baseline and candidate revisions. Retrieve actual execution evidence and compare diagnostic identities; pending or missing evidence does not satisfy verification. See AI_DEVELOPMENT.md for remote execution and reporting.
- Verification throughout: KPA is a development-time aid, not a substitute for runtime tests. Follow KPA_ARCHITECTURE.md and AI_DEVELOPMENT.md for commands, coverage and reporting. Distinguish implemented, statically assessed, execution-tested and user-confirmed behavior.
- Scale to scope: small fixes need not produce five separate artifacts or approval rounds. Existing agreed requirements and architecture remain valid unless affected.

A future Kuinu-based requirements/architecture design tool could represent intended requirements and architecture and compare them with KPA's extracted graph. This is a concept, not an implemented capability or new runtime requirement.

## Persistent issue-based development lifecycle

For substantial initiatives, maintain one GitHub issue as the living specification and execution ledger. Search before creating; reuse an existing matching issue. Small fixes may use a proportionate issue or existing parent issue. The issue body contains current scope, requirements, architecture, protocol design, decisions, acceptance criteria, target branch, authorization and checklist. Comments record chronological decisions, commits, test evidence and blockers. Commits reference the issue without automatically closing it.

| Phase/status | Transition criterion |
| --- | --- |
| Requirements Engineering | Agreed functional scope and acceptance criteria |
| Architectural Design | Maintainer approves architecture and material decisions |
| Ready for Execution | Approved specification, actionable checklist and explicit execution authorization |
| Executable Architecture | Coherent registered skeleton and recorded KPA/smoke evidence |
| Functional Completion | Agreed behavior and failure paths implemented; verification recorded |
| Visual Refinement | Agreed UX, documentation and final verification recorded |
| Ready for Acceptance | Committed delivery, acceptance checklist and explicit verification limitations |
| Completed | Maintainer accepts delivery; close issue |

Blocked is an orthogonal status, not a maturity phase: record the impediment, last completed phase, and required resolution. A paused conversation is not automatically a blocker. Do not advance a phase by merely announcing readiness. Record unverified exit criteria explicitly rather than treating them as passed. Maintainer authorization may cover phases 3–5 as one execution package; phase checkpoints remain mandatory but are not additional approval gates. Material scope or architecture changes require renewed agreement. Resume by reconciling issue tasks with actual branch history and evidence. See AI_DEVELOPMENT.md for operational rules.

### Continuous refinement and change control

The issue is a living specification, not a frozen initial design. Every subsequent proposal, decision, implementation change and acceptance finding must be reflected in the same issue during the work session. Record pending proposals separately from approved scope. Before implementing an agreed refinement, update the current requirements, affected design/contracts, acceptance criteria and task checklist together. Keep decision rationale and superseded versions in chronological comments, preserving prior commit and verification evidence.

Reassess completed tasks when requirements change: reopen affected tasks or add explicit revision tasks, invalidate stale acceptance evidence, and return to the appropriate maturity phase without discarding unaffected completed work. Obtain renewed approval only for consequential changes outside authorized scope. Synchronize implementation status and evidence after each coherent package and before delivery or interruption. Acceptance applies to the latest agreed specification and revision, not merely the first implementation. Continue the same issue for refinements; reopen a closed issue for an agreed continuation or link a separate issue for genuinely distinct scope. See AI_DEVELOPMENT.md for mandatory operational rules.
