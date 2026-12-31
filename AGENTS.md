# Kuinu — Agent Instructions

Establish the actual repository, branch, revision, working-tree changes, task scope and execution authorization. Preserve unrelated changes. Never infer supported APIs from other frameworks. Establish the environment and application startup approach once; reuse verified facts unless new evidence contradicts them.

Use the verified repository root explicitly for every terminal call; prefer the tool's working-directory argument, with an explicit cd fallback only when needed. Avoid opaque chained commands. Reuse verified application servers and established ports; consult KPA `--describe developmentEnvironmentOperations,agentPermissionReview --brief` for infrastructure and approval practices. Host approvals do not extend execution authority. For this demo's startup and smoke checks, see [DEMO_OPERATIONS.md](docs/DEMO_OPERATIONS.md) or KPA `--describe demoOperations`.

## Semantic-first bootstrap

Before substantive design or implementation, retrieve `node tools/kpa/analyze.mjs --describe aiArchitectureLearningPath --brief` and establish the complete foundation path and perspective lesson. Reuse established understanding within the same assignment; retrieve referenced concepts and inspect authentic examples selectively for the actual task, rather than expanding every reference. For multi-participant changes, retrieve the full learning path without --brief and consult the relevant advanced case by its registered identity. For migration or external application work, retrieve the relevant Applied Kuinu Engineering cases (for example `--describe applicationMigration,externalApplicationEngineering,architecturalEvidence --brief`); they are optional targeted learning beyond the foundation. For narrow corrections, prioritize the first runtime blocker and retrieve only relevant learning material. Distinguish declared architecture, runtime ownership, semantic knowledge, compatibility and engineering responsibility; resolve correctness before integration, and obtain authority for contract evolution. Existing normative authority and execution scope remain unchanged. If KPA is unavailable, read `public/kuinuCore/concepts/development/learning/aiArchitectureLearningPath.json` directly and the indexed case under `public/kuinuCore/concepts/development/learning/cases/`.

For substantive visual work, consult `--describe visualDesignEngineering,visualDesignTokens,visualPresentationPattern,visualDesignSpecimen --brief`. Reuse approved application visual references and shared patterns; obtain agreement on material unresolved visual decisions before broad rollout. Inspect actual rendered results and effective styles independently of functional/KPA results. Do not treat merely functional placeholders as visually accepted.

Select the appropriate approach: Correction (diagnose, correct, verify), Refinement (inspect, modify, verify), Development (Design, Implement & Verify, Review & Evolve; five underlying maturity disciplines), Architecture (investigate, design, decide, migrate, verify), or Investigation (discover, trace, establish evidence). Read the relevant approach using KPA Describe. Use targeted knowledge discovery rather than reading every document upfront.

From the repository root, install the isolated development dependency if needed: `npm --prefix tools/kpa install`. Use:

- `node tools/kpa/analyze.mjs --discover "intent not subscribed" --kind diagnosticPlaybook --limit 3` (replace query with the task).
- `node tools/kpa/analyze.mjs --describe diagnoseIntent` (or actual registered class/concept identity).
- `node tools/kpa/analyze.mjs --schema InteractionComponent` (structural allowlists, not complete validation).
- `node tools/kpa/analyze.mjs --explain KPA-INTENT` (actual diagnostic code; guidance, not root cause).

Use `--all --summary`, `--all --status indeterminate`, `--all --code KPA-INTENT`, or `--report <saved.json> --summary` for compact report views. Use `--describe correctionApproach --brief` or `--explain KPA-INTENT --brief` for concise knowledge. Filtered views are not full comparison reports; exit status still reflects the full analysis scope.

For runtime errors use `--trace "<exception message>"` to find literal source candidates (not proven root causes). Use `--locate Workspace` for registered source locations and `--describe Workspace,Orchestrator,Gate --brief` to batch knowledge queries in one analysis.

Describe, Discover, Locate and Trace use the knowledge path; they do not establish full compatibility. Explain and Analyze use full analysis. Add `--timing` to a live query to measure analyzer stages on stderr without changing JSON stdout.

Read the relevant normative rules in ARCHITECTURE.md, PROTOCOOOL.md, PROTOCOL.md and contribution rules in CODING_GUIDELINES.md; consult actual source and tests. Structured knowledge is a navigation and interpretation layer; original normative documents remain authoritative pending consolidation. Read [AI_DEVELOPMENT.md](docs/AI_DEVELOPMENT.md) for applicable workflow, authority, issue and verification requirements. If KPA is unavailable, use its targeted document/source fallback.

The modular Academy is discoverable via `--describe kuinuAcademy`, `--describe "Kuinu Requirements Engineer"` (or another registered engineering role), and the referenced pathway/module identities. The foundation full/brief view derives its curriculum from registered module and case concepts.

### Mandatory role refresher

Before substantive Kuinu work, establish the assigned engineering role(s), current repository/branch/revision and scope. Read the authoritative `academyRefresherPolicy` and each role’s mandatory refresher at that revision (for example `node tools/kpa/analyze.mjs --describe "Kuinu Framework Architect" --brief`). The returned `mandatoryRefresher` is a source-referenced selection, not evidence that the sources were read. Read the actual current declarations for every selected item. Do not substitute memory, previous assignments, graduation or a previously obtained manifest. An applicable role is not an execution grant. For multiple roles take the union and preserve provenance. Revalidate affected knowledge when the relevant revision changes; never claim readiness on unresolved or inaccessible mandatory knowledge. Retrieve assignment-specific knowledge, authentic examples and normative documents as required by the existing bootstrap.

Repository-only fallback: resolve the role, policy, pathway, required skills/module references and each `requiresRefresher` scope from the current `public/kuinuCore/kuinuDomainModel.json` (and the authorized application model where relevant). The policy and scopes specify the same traversal and exact domain selectors as the KPA manifest. Resolve each registered concept or class from that model; do not select from filenames or skip an entire domain because the agent believes it is already familiar. Report the revision, selected sources, any unavailable or unresolved declarations and relevant assignment interpretation. No shell/KPA requirement for this fallback, but no substitute for actual source retrieval.

This static mandatory knowledge manifest is not yet the full Academy Entrance, a proficiency assessment or proof of readiness. Preserve the existing bootstrap, normative authority and execution scope checks.

## Correction: blocker first

For a broken runtime flow, reproduce it early. Capture the first blocking exception, trace the actual call and contract, classify the cause and correct the smallest authorized divergence. Reproduce the same flow immediately; repeat until unblocked. Do not investigate unrelated test failures or secondary findings before an actionable blocker. If blocked outside scope, report exact evidence and stop dependent work; continue only valuable independent checks. Do not bypass framework boundaries. Use `--describe correctionApproach` for the decision procedure. Keep required baseline and final verification, but avoid repeated full analyses between small runtime corrections.

### Preserve contract sovereignty

A rejected value does not prove the contract is wrong. Trace it to its provider; prefer correcting the invalid value or fulfillment when the declared contract expresses approved intent. Change a contract only with evidence that it misrepresents intended behavior. Do not remove capabilities or alter types, defaults or constraints merely to silence an exception. Obtain authorization for consequential architectural changes. Once sufficient evidence exists, make the smallest justified correction and reproduce the failing flow before expanding investigation.

Before changing shared framework behavior, identify affected guarantees and consumers and verify their preservation with targeted regression tests. Scale investigation to impact.

After edits, reproduce with fresh browser modules and fresh error observations. Manage persistent servers independently of finite commands; check readiness, not termination. Stop assignment-owned processes or explicitly hand them over at completion.

## Execution and evidence

Use `--describe engineeringCycle,creativeEvolution,executionAuthorization --brief` for substantial development. Implementation authority preserves established obligations; contract evolution requires explicit authorized deltas. KPA supports engineering throughout, not only final verification. Validate Kuinu Blueprints with `node tools/blueprint/validate.mjs <file>`.

Apply the selected approach; substantial development follows the engineering cycle, retains five maturity disciplines and the persistent issue ledger. Obtain approval for consequential unapproved decisions, not individual files or routine commands. When authorized, implement and verify the coherent package autonomously. Do not substitute a plan for execution. Completion is measured against the agreed acceptance criteria, not intermediate milestones: reconcile evidence, continue the next authorized task, isolate genuine blockers to their dependent work and continue valuable independent work. Report incomplete packages and the exact next step rather than declaring completion. Operational authority is bounded too: verify actual environment, target and security preconditions; seek explicit authority for consequential shared service or persistent-data changes, continue independent approved work, and verify effective boundaries and cleanup. Distinguish KPA's own tests from application-specific analysis and integrated runtime evidence; see AI_DEVELOPMENT.md §05.3–05.4 and §06.

For declaration or relationship changes, capture full baseline and candidate JSON reports, run KPA tests independently, and compare:

```sh
node tools/kpa/analyze.mjs --all --format json > /tmp/kpa-baseline.json
# Implement the authorized change, then:
npm --prefix tools/kpa test
node tools/kpa/analyze.mjs --all --format json > /tmp/kpa-candidate.json
node tools/kpa/analyze.mjs --compare /tmp/kpa-baseline.json --candidate /tmp/kpa-candidate.json
```

Verify progressively: targeted correction, runtime reproduction, capability preservation, then final regression. Zero KPA incompatibilities establish neither architectural correctness nor runtime success. Use unique report paths for concurrent assignments. Exit 1 from Analyze means incompatibility evidence, not invocation failure; exit 2 means execution failure. Indeterminate means unknown, not invalid or compatible. A removed finding is not proof of correction. Inspect coverage changes, actual source, relevant tests and runtime behavior. Never suppress findings or weaken contracts merely to improve counts. Use exact-revision remote workflow evidence when local execution is unavailable, as described in AI_DEVELOPMENT.md. Report actual changes, evidence, limitations and material assumptions.

Use `node tools/kpa/analyze.mjs --doctor` for lightweight environment checks and `--changed` for a focused view of working-tree changes relative to HEAD. Changed still performs full analysis and retains its global exit status; it is not a complete impact analysis or a replacement for final full verification.
