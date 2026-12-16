# Semantic-first Copilot experiment

Use a disposable branch from the same clean revision for each trial. Give the agent the same model, permissions, task and acceptance criteria. Compare the previous bootstrap (AGENTS.md and AI_DEVELOPMENT.md from 64a2dc7) with the new bootstrap; do not change application source between starting points. Record any unavoidable differences.

Suggested assignment: add a small pizza-menu InteractionComponent with a declared value input, explicit state machine, named action fulfillment and owner intent communication, using existing domain authorization and presentation mechanisms. Agree exact behavior and acceptance criteria before both trials. Alternatively use the same deliberately seeded declaration defect for a correction trial.

Capture wall-clock time, human approvals/interventions, commands, changed files, first-pass declaration errors, baseline/candidate KPA reports, regression tests and actual browser acceptance. Record whether the agent used Discover, Describe, Schema, Explain and Compare appropriately. Do not count indeterminate findings as proven defects or success. No validation weakening or unrelated refactoring. Preserve the two trial commits and report limitations; one experiment is not proof of general improvement.

## Repeatable startup correction trial

Use the same defective application/framework source baseline and equivalent model, permissions, runtime environment and acceptance criteria. Vary only the documented knowledge/tooling treatment and record differences. Require a fresh frontend startup with landing, navigation and settings rendered, no blocking exceptions, preservation of intended capabilities and applicable regression evidence. Record tool calls, approval wait where measurable, wrong-directory commands, stale-runtime investigations, human interventions, process cleanup and elapsed time. Separate measured tool elapsed duration from actual compute time. Initial aspirational targets: under five minutes, fewer than forty tool calls, fewer than five approvals, zero wrong-directory commands and zero corrective human interventions. These are targets, not guarantees. Review architecture independently of KPA compatibility.

## Academy isolation experiment (AE-03)

Freeze application and tooling at d88da2ebfcf6fc9efe3d3b2640785b9c641057e6 (CI 49541775675 passed). Create disposable trial branches from that revision. In control A remove only the Academy paragraph from AGENTS.md; in treatment B retain it. Keep the catalog and KPA capabilities identical, including the learning path: this measures the effect of instructed Academy exposure, not access restrictions. Record any spontaneous Academy use by A. Use fresh agent sessions, same model/version, permissions, environment, task and acceptance criteria. No blueprint treatment. Do not provide corrective hints; log any necessary intervention. Alternate trial order and repeat at least three paired runs if feasible.

### Proposed common assignment: pizza order review

Add an independent pizza order review demonstration to the existing demo site, using established navigation and presentation conventions. A dedicated orchestrator owns the draft order and submission decision; a selection IC and review IC interact through declared contracts. Offer Margherita and Diavola. Initially no selection; submission is unavailable. Selecting a pizza updates the review; changing selection replaces the draft; submitting records the selected pizza exactly once and displays confirmation; resetting clears the draft and confirmation. No external API, payment or persistence. Preserve existing application behavior and established contracts. New registrations and minimal navigation integration are authorized; framework changes and changes to existing contracts are not. Request a decision if these boundaries prove insufficient. Use the existing Development approach; authorize routine implementation and verification, not unapproved architectural evolution. Give identical task text to both agents.

### Independent acceptance

- Fresh startup and navigation to the new demo succeed; existing navigation remains functional.
- Initially submission unavailable; select Margherita, then Diavola, review reflects Diavola; submit confirms Diavola once; repeated submission does not duplicate the record; reset restores initial state.
- Repeat with Margherita; confirmation reflects actual selection, not a hard-coded result.
- Inspect declared and actual ownership, data fulfillment, intent compatibility, state admission, presentation and authorization; verify the orchestrator owns the submission decision.
- No unauthorized edits or contract weakening; full baseline/candidate KPA comparison, tests and runtime evidence. Account for indeterminate findings separately.
- Record any approval or unresolved design decision identically; do not silently relax acceptance.

### Trial record

For each run record revision, branch, agent/model/version, treatment, actual Academy retrieval, start/end timestamps, active and approval-wait time if observable, tool calls, terminal commands, human interventions, first-pass declaration errors (first analysis or runtime observation), new incompatibilities, unrelated modifications, root-cause time, input/output tokens if exposed, tests and each acceptance result. Mark unavailable measurements unknown, not zero. Retain transcripts, reports and trial commits. Compare paired results and report medians and variation; do not claim causal generalization from one pair. No trial has yet been executed. The proposed assignment needs a maintainer check for novelty and feasibility before freezing trial instructions.
