# Kuinu — AI Development Instructions

Status: semantic-first operational bootstrap for Nadira; normative source consolidation remains pending. Applies to AI-assisted design, implementation, review and maintenance. No prior knowledge of Kuinu is assumed.

## 01 — Bootstrap (mandatory)

Establish repository, branch, revision, working-tree state, scope and authorization. Select Correction, Refinement, Development, Architecture or Investigation. Use AGENTS.md commands to describe the selected approach, discover relevant knowledge, inspect actual declarations and expand dependencies only as needed. Read relevant normative sections and contribution rules, not every document indiscriminately. If semantic tooling is unavailable or coverage is insufficient, discover the same relevant knowledge directly in docs/ and source. Report contradictions and missing sources. Existing normative documents retain authority during transition.

Correction uses diagnose/correct/verify; Refinement inspect/modify/verify; Development retains the five maturity phases; Architecture investigates/designs/decides/migrates/verifies; Investigation discovers/traces/establishes evidence. Authorization is independent of approach. Substantial work retains section 09 issue governance. Do not impose five phases on a localized correction.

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

Follow applicable contribution rules and the selected approach. The following five-phase instructions apply to substantial Development and relevant Architecture assignments, not every correction or refinement.

For unstructured requests, actively facilitate requirements engineering: clarify purpose, actors, main flows, information, shared versus specific elements, reuse, suitable patterns, layout, integrations, failure paths and acceptance criteria. Separate explicit requirements from assumptions and proposals; ask only consequential questions. Do not repeat already agreed requirements.

Before substantial implementation, present a compact source-grounded architectural concept showing component inventory and nesting, responsibilities, main directed contracts/intents, principal states/transitions and layout. Distinguish ownership, composition and presentation. Identify reused versus new components and obtain agreement on material decisions. Trace substantial requirements to components and acceptance tests.

After agreement, implement the entire executable architecture in one coherent delivery step with actual registrations and main interfaces, identifiable placeholders and test controls. Then complete all agreed flows, states, contracts, intents and actions, followed by visual refinement. Verify at each maturity checkpoint; do not ask for per-file approval or claim unavailable execution. Revisit earlier phases deliberately when needed.

1. Identify the task's intended behavior and affected architectural components.
2. Define component responsibilities, ownership, composition, contracts, fulfillment, communication and state transitions before private implementation.
3. Establish the real application skeleton and validate its relationships.
4. Implement coherent functionality against the agreed interfaces. Keep architectural boundaries explicit; use private abstractions where appropriate.
5. Reuse verified framework mechanisms and patterns. Preserve deterministic behavior and technology independence; do not introduce mandatory runtime dependencies or build tooling without an agreed architectural decision.
6. Execute the agreed coherent package without repeatedly requesting approval for individual files. Pause for genuine blockers, conflicting requirements or new architectural decisions.

Do not substitute a plan for execution when implementation was requested. Preserve unrelated changes and avoid speculative refactoring.

For substantial visual changes, retrieve the Academy's `visualDesignEngineering`, `visualDesignTokens`, `visualPresentationPattern` and `visualDesignSpecimen` concepts. For cumulative Semantic Visual Engineering, retrieve `visualLookAlike`, `visualDesignGuideline`, `visualDesignInstruction`, `visualDesignContext`, `visualDesignReconciliation` and `visualComponentReconciliation`. Derive or update reusable guidelines from illustrative examples or direct input, complement them with approved precise contextual instructions, and reconcile contradictory evidence before changing shared semantics. Verify new ICs/slices against applicable rules and comparable peers where available; reuse previously reconciled knowledge and verify composition/integration. No PNG is mandatory for every screen/state/breakpoint. For expressly scoped close-match visual contracts, also retrieve `visualContractEngineering`, `visualMaster`, `visualSemanticExtraction`, `visualMaterialization`, `visualVerification` and `visualAcceptance`. WYSIWYB requires a comparable actual rendering and a recorded reconciliation loop; `kuinuVisualAnalyzer` describes the isolated KVA prototype; consult `tools/kva/README.md` for installation, diagnostic measurements, capture and limits. Distinguish application visual language, shared realized design roles, concrete composition patterns and approved visual references. When material design choices are unresolved, agree a representative specimen before wide reuse; do not introduce new approval checkpoints for routine work against an approved pattern. Verify the actual application independently: compare representative states and breakpoints, inspect effective styles and legacy/global conflicts, check accessibility and record visual evidence/limitations separately from functional and KPA results. Keep mockups, executable placeholders, implementation evidence and maintainer acceptance distinct.

### 05.1 — Alignment and execution modes

Alignment mode applies while functional scope or consequential architectural decisions remain unresolved. Present the implementation concept, ask focused questions and obtain agreement. A generic request for the next step does not resolve an outstanding material decision. Do not block on private implementation choices or minor uncertainties that can be handled with transparent assumptions.

Execution mode begins when the user approves the relevant concept and authorizes implementation of the phase. Approval and an instruction to proceed may be expressed together in ordinary language; no special phrase or repeated confirmation is required. Treat the agreed phase as the delivery unit. Individual implementation steps, files, dependency ordering, commits within authorized scope and verification operations are internal execution steps, not user approval checkpoints.

In execution mode:
- Invoke available repository and execution tools to make actual changes in the current turn. Do not merely announce readiness, describe future tool calls or substitute a plan for implementation.
- Work through the agreed package autonomously, preserving unrelated changes. Progress reports do not terminate execution or request routine approval.
- Resolve private implementation decisions independently; disclose material assumptions. Reuse verified patterns and maintain agreed contracts.
- Interrupt for a genuine technical blocker, unavailable capability, conflicting requirement or consequential architectural decision outside approved scope. Explain the precise issue and what decision or capability is needed. Respect tool permissions and repository authorization.
- If the complete package cannot be delivered in the current turn, complete as much coherent work as possible, commit only within authorized scope, and report actual changes, verification, the specific limitation and remaining work. Do not promise background execution or claim completion without evidence.
- At the phase boundary report the delivered result and verification. Do not automatically expand into an unapproved phase.

Example explicit execution handoff (use when needed, not as a mandatory ritual):

> The architectural concept and outstanding design decisions are approved. Execute Phase 3 autonomously as one coherent delivery package. Individual implementation steps are internal execution steps, not user approval checkpoints. Use available repository tools to implement actual changes now. Interrupt only for genuine blockers, tool limitations or consequential decisions outside scope. If unable to finish, deliver coherent partial work and report the actual limitation and remaining work.

### 05.2 — Blocker-first correction

For runtime correction, prioritize the first reproducible exception that blocks the requested behavior. Capture one relevant baseline (KPA for declaration/relationship changes), then reproduce the failure in the actual configured environment. Trace the failing call and its declared contract to the first authoritative divergence. Classify it as application, framework, environment or unresolved using evidence. Correct the smallest authorized cause, run a targeted check, restart or reproduce the same flow, and repeat with the next blocker. Do not investigate unrelated warnings, indeterminate findings or pre-existing test failures while an actionable blocker prevents the requested flow. If the cause is outside authorized scope, record exact evidence, affected flows and required authorization; stop work on dependent flows, continue only independent authorized checks with clear value, and report the blocker promptly. Never bypass architecture or weaken validation. If runtime execution is unavailable, report that limitation and use targeted static evidence without claiming runtime success. Finish with applicable regression tests, candidate KPA and comparison; retain reports for review.

For an application-only assignment, a confirmed Core defect is a blocker, not permission to edit Core. Distinguish a suspected cause from a confirmed divergence. Do not repeatedly reconsider a classification without new evidence. Use the actual configured backend when required; a static server is not equivalent. Retain baseline/candidate reports and avoid incidental cleanup or test rewrites outside scope. Issue governance applies to substantial work; an existing unrelated issue is not a prerequisite to a localized correction.

### 05.3 — Completion, milestones and blockers

Evaluate completion against the agreed acceptance criteria and authorization boundary, not the number of completed implementation steps. A milestone is a coherent increment with its own evidence; it is not a delivery boundary unless explicitly agreed. A blocker is a specific missing decision, authority, capability or prerequisite that prevents an identified outcome. Completion means all acceptance criteria for the authorized delivery package have been met with the required evidence; maintainer acceptance remains a separate decision where required.

- At each milestone, reconcile the approved requirements, checklist and verification evidence. Identify the next outstanding authorized task and continue in the same execution session. Do not stop merely because a component works, a migration succeeds, an intermediate test passes, or a progress report has been delivered.
- When blocked, record the exact evidence, affected acceptance criteria, dependent work and required resolution. Stop unsafe or dependent work; continue valuable independent authorized work without bypassing the blocker. Do not turn an unrelated unresolved detail into an assignment-wide dependency.
- Before reporting completion, trace every acceptance criterion to the implemented behavior and applicable evidence at the actual revision. Distinguish implemented, tested, verified, blocked and not yet executed; a successful isolated test does not establish the integrated flow. Run the agreed end-to-end checks with the real configured participants where required; mocked or partial execution is not equivalent.
- If the execution budget or environment prevents completion, deliver the coherent partial result, record the exact next task and missing verification, and state that the package is incomplete. Never invent a blocker or expand scope, bypass security, or perform an unapproved commit, deployment or data mutation to satisfy a completion mandate.

### 05.4 — Operational authority and verified environmental preconditions

Application implementation authority is not blanket authority over the host, shared services, persistent databases, credentials or deployment. Treat an operational/security precondition as an acceptance constraint, not a detail to work around. For example, approval for a deliberately weak local-only development account does not authorize creating it while its service is reachable from other machines, or changing shared network listeners without approval.

- Establish the actual configured environment, first failing operation, target identity and relevant trust/exposure boundary using observed evidence. Validate prerequisites, migrations and privileges before modifying persistent data; do not infer missing test data from an unrelated initialization error.
- If a precondition fails, choose the smallest safe options (including isolated application-specific setup where feasible), identify affected consumers, disruption and rollback, and request a precise decision for any shared infrastructure change outside scope. Continue independent approved work that does not depend on that decision.
- After approval, preserve existing service/data obligations, keep rollback material and verify the actual effective boundary and service readiness after changes, not just configuration text. Where persistence matters, establish what will happen on restart without needlessly interrupting shared services. Recheck the relevant boundary before the constrained operation; a point-in-time check is not a permanent security guarantee.
- Use synthetic, repeatable, non-destructive data provisioning with explicit target checks, collision detection and safe secret handling. Keep temporary infrastructure and credentials out of repositories, logs and training examples; remove assignment-owned temporary bridges and report remaining risks. Do not turn development-only exceptions into production policy.
- Verify the original operation through its real participants, including required negative cases and absence of unauthorized access. Record the actual configuration prerequisites, observed results, remaining limitations and any shared-service changes so another engineer can reproduce or safely reverse the setup.

For recurring tool approvals, consult `agentPermissionReview` in the Academy. Audit structured request/decision records locally, distinguish human from automatic outcomes, and propose narrowly scoped permission rules for operator review. Never infer assignment authority from tool approval or bypass host controls. Keep sensitive content out of shared audit reports.

## 06 — Verification and reporting

Before delivery, inspect all changed and affected relationships for:
- Required input fulfillment, value/binding/callback modes and declared type compatibility.
- Intent direction, source/target layers, parameters and result contracts according to the supported protocol.
- Domain authorization, actual ownership scope, explicit and automatic subscription rules.
- Data resolution references, inherited layers, state-machine mappings and registered classes.
- Nested collection member fulfillment, lifecycle and relevant presentation behavior.

Distinguish verified compatible, verified incompatible and not statically verifiable. Dynamic behavior requires appropriate targeted tests; absence of a detected error is not proof of compatibility.

### KPA verification workflow (mandatory for architectural changes)

Use KPA Discover/Describe/Explain for relevant knowledge and Schema for structural allowlists. Consult KPA_ARCHITECTURE.md for relevant coverage limitations. From the repository root, install the isolated development dependency if necessary:

```sh
npm --prefix tools/kpa install
node tools/kpa/analyze.mjs --all
node tools/kpa/analyze.mjs --class kuinu.demo.PizzaSelector --dependencies --format json
npm --prefix tools/kpa test
```

Replace the example class ID with the actual registered identity. Establish a baseline before changing declarations, repeat after the coherent skeleton is established, and repeat before delivery. Use scoped analysis for fast feedback and full analysis for final cross-component comparison. Scoped reports currently filter findings from a full analysis; dependency traversal covers symbolic composition and Collection members, not all transitive communication or imperative dependencies. Inspect affected counterpart classes manually and use full analysis when in doubt.

For assignment-specific responsibility, pass a validated Blueprint to `--perspective`; add `--agent` for a bounded summary of actionable corrections, external blockers, integration findings, unrelated external defects, informational findings and indeterminate assessments:

```sh
node tools/blueprint/validate.mjs blueprints/engineering-approach.blueprint.json
node tools/kpa/analyze.mjs --all --perspective blueprints/engineering-approach.blueprint.json --agent
node tools/kpa/analyze.mjs --compare /tmp/kpa-baseline.json --candidate /tmp/kpa-candidate.json --perspective blueprints/engineering-approach.blueprint.json --agent
```

Perspective attribution does not filter findings or change architectural status. Agent sections report total and omitted counts; use full `--all --format json` output for exhaustive findings.

Use --compare baseline.json --candidate candidate.json on same-scope Analyze JSON reports. Inspect added, removed, changed and ambiguous findings and coverage differences; removed findings do not establish correction. Compare uses heuristic identities. Inspect actual evidence, not just aggregate counts. Investigate demonstrated incompatibilities; fix introduced defects and report pre-existing unrelated findings without silently broadening scope. Indeterminate findings require source inspection or targeted tests where relevant. Do not suppress findings, weaken contracts or restructure working code merely to improve counts. Exit 0 means no incompatible finding in the selected scope, not complete compatibility; exit 1 means incompatible findings; exit 2 means invocation or analysis failure.

If the execution environment cannot install dependencies or run Node against the checkout, use the remote GitHub Actions procedure below before declaring execution unavailable. If neither route works, disclose the limitation, perform explicit source checks and provide the exact commands for local verification. Do not claim execution or results without evidence. KPA supplements, never replaces, runtime and integration tests.

KPA's own test suite verifies the analyzer against its test cases; it does not establish compatibility of the consuming application. Report analyzer test results separately from the application's actual Analyze scope, revision, coverage, diagnostic statuses and baseline comparison when applicable. Report runtime/integration and functional acceptance evidence separately; unexecuted or mocked paths must not be described as verified end-to-end.

Discover and run applicable existing tests using repository instructions. Add targeted regression tests where appropriate. Distinguish source inspection, isolated automated tests, browser/integration tests and user-confirmed results. Never claim tests passed without evidence.

Report actual changes, source references, tests executed and results, unresolved compatibility questions, blockers and any decisions made without explicit guidance. Commit only as authorized by the task and repository workflow.

### Remote KPA execution through GitHub Actions

The workflow `.github/workflows/kpa.yml` runs on pushes and pull requests and supports manual dispatch when available. For agents without a local checkout, retrieve the push workflow run for the exact commit SHA, then its job status, logs and `kpa-evidence` artifact. The artifact contains execution.json (commit, run identity, commands, exit codes, summary and coverage), analysis.json (native KPA report), analysis.stderr and tests.log. For pull requests distinguish the analyzed merge SHA from the branch head; prefer push runs for exact branch revisions.

Before architectural design retrieve baseline evidence; after implementation retrieve candidate evidence and compare diagnostic identities and source evidence. Verify that the run and report refer to the intended SHA and that execution completed. Pending, missing, expired, failed-to-start or stale evidence is not verification. A failed analysis with exit 1 is valid evidence of incompatibility, not successful verification; exit 2 is an execution failure. Report run links, commit, command exit codes, findings and unresolved limitations. Do not claim KPA execution based on manual inspection or a successful commit. If neither local nor remote execution is available, follow the limitation procedure above. GitHub Actions does not replace runtime tests.

#### Operational procedure for repository-connected AI agents (verified 2026-12-12)

1. Resolve the exact baseline or candidate commit SHA from the repository. Discover available GitHub connector capabilities rather than assuming local shell access or a workflow dispatch operation.
2. Query workflow runs for that SHA with event push (GitHub connector: fetch_commit_workflow_runs). Select Kuinu Protocol Analysis and verify the run's head SHA and event. An authorized implementation push automatically triggers KPA; do not create unrelated commits merely to trigger a run.
3. Retrieve the run jobs (fetch_workflow_run_jobs), then the kpa job logs (fetch_workflow_job_logs). If queued or running, check again within the available execution budget. If still pending, report the run and outstanding verification explicitly; do not claim completion or promise background work.
4. Read the emitted execution report and actual test output, including both command exit codes, test counts, coverage and non-compatible diagnostic records. Verify the report commit against the intended revision. Retrieve artifact metadata (fetch_workflow_run_artifacts); use the full analysis.json artifact when detailed compatible findings or contract comparisons are needed. Log evidence is sufficient for the reported exit codes and printed diagnostics; do not claim artifact contents were inspected unless actually retrieved and read.
5. Compare baseline and candidate findings by identity and evidence. If historical baseline evidence is missing, do not substitute historical aggregate counts for a fresh diagnostic comparison. Use an authorized local or remote execution route where possible and explicitly record any remaining baseline gap.
6. Treat verification as part of autonomous phase execution, not a separate user approval checkpoint. Report actual run URL, commit SHA, commands, exit codes, test counts, findings and limitations before declaring a phase verified. Zero incompatible findings does not resolve indeterminate findings or establish runtime correctness.

## 07 — Knowledge maintenance

Keep documentation and implementation aligned. Record adopted architectural decisions in the appropriate normative documents and rationale records where available; record implementation status and verification limits in CURRENT_STATE.md/RUNTIME.md. Track future capabilities in REQUIREMENTS.md or the agreed issue workflow. Update component-local descriptions when responsibilities or interfaces change.

Do not promote historical notes or proposed capabilities to current guarantees. Maintain this bootstrap as a discovery and workflow guide, not a duplicate specification. Update its paths and verification instructions when the repository structure or tooling changes.

## 08 — Historical cold-start experiment observations (2026-12-12)

Use case: continuation of the interactive component documentation page, with Phase 1 requirements already agreed and a separate conversation instructed to read AGENTS.md and perform Phase 2. Maintainer-reported observations: the AI produced a methodology-aligned assessment and identified two consequential design questions. A deliberate request to proceed without answering them was refused, as intended. After clarification, the AI nevertheless continued to request individual implementation approvals and sometimes announced work rather than executing the full package. An explicit execution-mode handoff as above successfully changed the observed behavior and the maintainer reported that implementation proceeded.

Interpretation: repository-based alignment and architectural approval discipline showed promising results; autonomous execution needed a clearer handoff in this instance. This is one qualitative experiment, not proof of a universal causal mechanism or model reliability. The explicit mode transition is adopted as a workflow improvement, not a runtime Kuinu state machine. Do not infer successful implementation from tool activity or conversational behavior alone. Subsequent evidence is recorded below.

### Follow-up evidence — remote KPA feedback loop (2026-12-12)

The maintainer subsequently reported that the interactive documentation implementation worked flawlessly in their own check; this is user-confirmed behavior, not an independently executed browser regression suite. The AI acknowledged that it had not actually executed KPA during Phase 2 or Phase 3, despite the mandatory verification instructions. Manual source inspection and historical results had not established an execution baseline.

To address the execution gap, commit a8f965ecccaf413966d304d91d3c9ffa11e26ea5 introduced the push-triggered GitHub Actions KPA workflow and remote verification instructions. The AI successfully retrieved the completed run, job logs and artifact metadata using the GitHub connector, without local shell execution.

- Evidence: https://github.com/TheFab42/kuinu/actions/runs/48994680733 (push, attempt 1, success).
- Analyzed revision: a8f965ecccaf413966d304d91d3c9ffa11e26ea5.
- Commands: npm --prefix tools/kpa install --no-audit --no-fund (successful step); npm --prefix tools/kpa test (exit 0, 30 passed, 0 failed); node tools/kpa/analyze.mjs --all --format json (exit 0).
- Findings: 396 compatible, 0 incompatible, 13 indeterminate (4 UI definitions, 4 fulfillment types, 5 subscription arguments).
- Evidence artifact: kpa-evidence, ID 16624704801. Artifact existence and SHA association verified; ZIP contents were not independently extracted. Results were read from actual job logs.
- Limitations: no freshly executed pre-implementation baseline or diagnostic-by-diagnostic historical comparison; no independent browser regression execution. GitHub warned about the deprecated Node runtime of the v4 actions, although execution succeeded.

This demonstrates an operational remote execution and evidence retrieval loop for the tested revision and connector. It does not establish universal AI reliability, complete static coverage or future workflow availability. Always retrieve current commit-specific evidence rather than reuse these historical results as verification.

## 09 — Persistent issue-based execution (mandatory for substantial work)

Before requirements engineering or implementation, search repository issues for the same initiative; reuse the matching issue, or create one if absent. Read its body and comments. Use the issue as the task-specific specification and execution ledger; repository normative documents remain authoritative for framework rules. Do not infer approval from an issue's existence or from AI-authored proposals.

Maintain the issue body with objective, requirements, approved architecture, directed contracts/intents, decisions, branch, phase, execution authorization, acceptance criteria and an actionable checklist. Record chronological decisions, commits, verification evidence and blockers in comments. Preserve human edits; reread before updating. Persist approved decisions before implementing. Never mark a task complete without evidence.

When instructed to resume an issue, resolve its branch and current head, read the issue and comments, reconcile checked tasks with actual commits and verification, and start at the first outstanding authorized task. Do not repeat approved alignment. Ready for Execution plus maintainer authorization to execute phases 3–5 permits autonomous execution across those phases without routine approval checkpoints. Invoke repository tools and make actual changes; a plan or readiness statement is not execution. Reference the issue in commit messages using Refs #N (not automatic closing keywords). After each coherent checkpoint update the checklist, phase and evidence; continue immediately within the available execution budget. If interrupted, record the exact last completed task, next task, revision and outstanding verification. Use Blocked only for a genuine impediment, with reason and resolution needed; an interrupted turn alone is not a technical blocker.

Use the phase/status fields in the issue body as canonical; phase labels (phase:requirements, phase:architecture, phase:ready, phase:executable, phase:functional, phase:visual, phase:acceptance, phase:completed) and status:blocked are optional mirrors when available. Preserve unrelated labels. Do not close until maintainer acceptance. If issue access is unavailable, disclose it and do not pretend the ledger was updated.

Example: "Read AGENTS.md on the specified branch. Resume issue #N from its first outstanding authorized task; execute autonomously until Ready for Acceptance or a genuine blocker, updating the issue with actual evidence."

### Continuous specification synchronization (mandatory)

The issue remains the living specification throughout implementation, review, acceptance and subsequent refinement. Whenever the maintainer proposes a change or a new finding affects the initiative, reread the current issue and comments and record the proposal or finding, distinguishing pending decisions from approved changes. Do this in the same work session, not as a deferred documentation task. Once a change is agreed, update the existing issue body before implementing it: revise affected requirements, architecture, protocol/interface design, visual and behavioral decisions, acceptance criteria, dependencies and implementation checklist. Preserve unaffected scope and stable requirement/task identities. Record what changed, why, and the approval in a chronological comment; superseded decisions remain historical, not competing current instructions.

Reassess previously completed tasks and verification evidence against the revised specification. Reopen affected checklist items or add explicit revision tasks, retaining prior completion and commit evidence in comments; never silently erase history or leave obsolete acceptance evidence marked current. Update the phase and authorization to reflect the revised scope; consequential changes require approval, while authorized refinements proceed without redundant checkpoints. After each implementation package, synchronize the issue with actual changes, commits, tests, remaining work and limitations before reporting delivery. If interrupted, persist the latest agreed specification and exact execution state. If an issue is already closed, reopen it for an agreed continuation or create a linked follow-up when the work is genuinely separate; do not create duplicates for ordinary refinements. If issue access fails, explicitly report the unsynchronized changes and do not claim the issue is current.

This applies equally to follow-up requests after the first implementation, visual refinements, bug fixes within the initiative and acceptance feedback. The issue must enable a fresh agent to resume from the latest agreed design and actual implementation state without reconstructing decisions from chat history.


### Contract sovereignty during correction

A contract violation is not evidence that the contract is defective. Trace the rejected value to its originating provider and establish the intended capability from authoritative declarations, architectural decisions and consumers. If the provider violates a correct contract, correct the provider. If fulfillment violates the intended contract, correct fulfillment. Change the contract only when evidence establishes that it misrepresents approved intent; capability removal or other consequential architectural changes require explicit authorization. Do not change accepted types, defaults, constraints or documentation merely to silence a runtime exception. Verify the smallest correction by reproducing the failing flow.

For example, a scalar rejected by an array contract requires tracing the provider and intended array semantics before considering a contract change. A correctly rejected value is not justification for removing array support. A successful restart alone does not establish preservation of the intended capability.

### Evidence, impact and investigation economy

Static protocol compatibility within KPA coverage does not establish preservation of intended capabilities, architectural guarantees or runtime behavior. Zero new incompatibilities cannot authorize architectural changes.

Before changing shared framework behavior, identify the affected architectural guarantee and relevant consumers, establish how the correction preserves that guarantee, and verify it with a targeted regression test. Scale investigation to the potential impact; consequential changes outside approved intent require authorization.

Establish repository root, revision, working-tree state, execution environment, application entry point and verification approach once. Use KPA Doctor for environment checks and targeted knowledge queries for actual questions. Reuse established facts unless contradicted by new evidence. Application-specific operational knowledge should describe verified startup commands, backend dependencies, successful startup criteria and recoverable versus blocking failures; distinguish temporary test setups from supported environments.

Verify progressively: targeted defect check, reproduction of the previously blocked runtime flow, preservation of affected capabilities and guarantees, then applicable comprehensive regression tests and full KPA comparison at the completion boundary. Retain required baseline evidence. Avoid repeating full regression suites after every small correction unless impact warrants it. Successful startup alone is not complete verification.

### Operational correction loop

Correction loop with exit criteria: (1) establish environment once, with root, revision, scope and startup method known; (2) reproduce the first blocking exception in a fresh runtime, with exact evidence; (3) trace to the authoritative divergence, with intended behavior and authorized correction established; (4) implement the smallest correction preserving guarantees; (5) verify the defect and reproduce the same flow on current source. If another blocker appears return to step 2. Once acceptance criteria are met, perform applicable final regression, manage infrastructure and report completion; do not expand scope without authorization.

Terminal calls may start in independent working directories. Retain the verified repository root and prefer the tool's explicit cwd argument; prefix commands with cd only if that argument is unavailable. Do not assume a previous cd persists. Keep consequential operations separately inspectable; use documented project-owned validation/test entry points where appropriate. Do not rearrange commands to evade tool approval. Use KPA Doctor once and select targeted queries based on the next unresolved question.

After a source change, verify that the browser executes the changed source before diagnosing a repeated exception: reload with cache disabled or use a fresh browser context, clear prior error observations, and reproduce the same flow. If freshness is uncertain, check the served module against the edited source.

Distinguish finite commands from persistent infrastructure. Verify and reuse appropriate running development servers, preferred ports and the intended profile; choose and record a justified alternate only when needed. Start servers in a managed background process, verify identity, effective exposure and readiness with bounded checks, and continue without waiting for termination. The Academy concept `developmentEnvironmentOperations` covers startup, reuse, isolated fixtures, handoff and cleanup. At completion stop only processes started for the assignment or explicitly hand them over, reporting their status. Use bounded waits for finite commands and investigate timeouts rather than repeating them blindly.
