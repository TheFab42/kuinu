# AI engineering enablement — Nadira

Status: AE-01–06 approved by maintainer, 2026-12-15. Implementation and verification pending. This is the initiative ledger, not a second normative handbook. Existing normative authority remains unchanged until the transition gate passes.

## Approved decisions

- AE-01: Semantic knowledge becomes authoritative after verified migration.
- AE-02: Lean documentation provides bootstrap, navigation, governance and operational instructions; avoid duplicating semantic knowledge.
- AE-03: Discoverable learning paths reference authoritative concepts and authentic implementations.
- AE-04: Resolve intrinsic and fulfillment violations first; integrate by adapting to established contracts second; request contract evolution decisions third. All edits require scope authority. Prioritize actionable runtime blockers.
- AE-05: Assignment scope distinguishes implementation permission from specified contract evolution permission. Outside scope, inspect and propose, never silently modify. Approved decisions extend scope explicitly.
- AE-06: Substantial Phase 02 designs deliver a structured Semantic Design Blueprint for Phase 03: approved semantics, participants, principal contracts, composition, relationships, states, flows, scope, decisions and independent acceptance criteria. Distinguish approved, proposed and open details. Phase 03 completes rather than reinterprets the design. Approved handover format: one AI-optimized JSON file plus a standardized execution prompt. Preserve actual protocol declarations wherever established; distinguish transferable declarations, architectural context and engineering governance. Reference existing components by identity and authorized delta, not copied protocols. Avoid redundant framework instructions and human-facing narrative. Exact schema and declaration compatibility remain Package 04 work.

## Package 01 — knowledge ownership and reconciliation

Initial inventory: main tree 317bb3539214a2ee586dcaac351651c93f1e1c77. Existing concepts live under public/kuinuCore/concepts/development. Reuse existing domains rather than create parallel handbooks.

| Authority | Existing source / target | Action |
| --- | --- | --- |
| Bootstrap and commands | AGENTS.md, AI_DEVELOPMENT.md | Retain minimum independent discovery and fallback; shorten only after verified consumption |
| Normative architecture | ARCHITECTURE.md, PROTOCOOOL.md, PROTOCOL.md; framework decisions/rules | Reconcile numbered and unnumbered rules, conflicts, examples and validator coverage before transfer |
| Contribution rules | CODING_GUIDELINES.md; development/principles | Reconcile mandatory versus recommended guidance |
| Composition | IMPLEMENTATION_PATTERNS.md; development/patterns | Verify source paths, current contracts and status; enrich complex examples |
| Governance | DEVELOPMENT_METHODOLOGY.md; development/methodology and collaboration | Extend existing phase and authority concepts |
| Resolution | development/diagnosis and analysis | Extend existing playbooks with responsibility, precedence, evidence and escalation |
| Learning | development learning path (new) | Reference existing concepts, authentic protocols and patterns |
| Blueprint | development/methodology | Define design artifact, not runtime protocol |
| Technical truth | source, schemas, tests, KPA reports | Keep revision-bound evidence distinct from normative intent |
| Historical evidence | SEMANTIC-SELF-DESCRIPTION.md, experiment reports | Retain history, not current verification |

### Targeted reconciliation findings

- semanticAuthorityTransition already defines the intended authority model. Its status remains proposed implementation; AE-01 approves direction, not completed migration.
- semanticConsolidationChecks already specifies catalog integrity, coverage and conflict checks. Reuse as the transition gate.
- aiAuthority and semanticBootstrapTarget correctly retain document authority today. Do not switch until gate passes.
- executionAuthorization already separates phase from permission. Extend with explicit implementation and contract evolution scope.
- diagnosticWorkflow already includes blocker-first, contract sovereignty, evidence and minimal correction. Add ordered resolution classification without duplicating operational steps.
- developmentPhase2 and developmentPhase3 already describe architecture and executable skeleton; add structured handover and conformance requirements.
- implementationPattern07 already describes skeleton-first development; link to blueprint rather than duplicate it. Its illustrative example is not a verified implementation.
- Existing migration ledger reports unresolved unnumbered prose, legacy ownership/subscription examples and AD-14 behavioral state-machine reconciliation. These remain open, not newly verified.

### Transition gate

Inventory all normative statements and map each to a unique authoritative concept or explicit retained technical source. Resolve conflicts with maintainer where necessary. Verify registration, identities, references, vocabulary, discoverability without runtime startup, and representative AI retrieval. Run KPA tests and baseline/candidate comparison; record coverage and unknowns. Preserve original documents until approved transition. Then replace duplicate prose with references or generated views.

### Packages

1. Knowledge architecture: complete reconciliation, authority map and baseline experiment.
2. AI education: crash course, perspectives and authentic composition patterns.
3. Engineering governance: three resolution layers, scope, design authority and handbook.
4. Semantic Design Blueprint: schema, phase handover and real-feature pilot.
5. KPA engineering support: responsibility guidance, scope and change verification.
6. Shared analysis infrastructure: CLI/runtime/Explorer/AI, prospective blueprint analysis.
7. Autonomy and performance: repeated controlled experiments, isolated parallel work.

Baseline experiment: use existing docs/KPA-COPILOT-EXPERIMENT.md; compare same revision, model, task, permissions and acceptance criteria in isolated branches. Record elapsed time, commands, interventions, first-pass errors, unauthorized changes, root-cause time, KPA comparison and functional acceptance. No measured baseline yet.

## Evidence and open work

Branch feature/ai-engineering-enablement created from main. Initial document/tree inventory and targeted inspection of nine concepts completed. Full concept-by-concept reconciliation, authentic source reference validation, experiment execution, KPA tests and authority transition remain outstanding. No runtime or executable contract changes authorized in Package 01.

## Package 01.1 — numbered architecture reconciliation
Compared all 15 AD decision-table statements and all 48 ARCH numbered rules against their registered concept descriptions. All 63 preserve source content; normalization removes Markdown formatting and whitespace, with heading-to-colon conversion for ARCH-013–016. No substantive differences. Corrected older functional-layer state-machine wording in PROTOCOL.md to behavioral-layer wording per AD-14 (144915a4). This is textual coverage evidence only; supplementary prose, relationships, implementation conformance, remaining protocol rules and KPA execution are not verified by this audit.

### Numbered protocol reconciliation
Compared PROT-001–046 against their registered semantic descriptions, including indented normative qualifications. All 46 match after Markdown and whitespace normalization. Combined numbered coverage: 109/109 statements, zero substantive textual differences. Nine supplemental sections and unnumbered prose remain outstanding. This does not establish runtime conformance or authority transition readiness.

### Supplemental protocol reconciliation
All nine supplemental concept descriptions occur in PROTOCOL.md after Markdown/whitespace normalization. Initial inventory comparison complete: 118/118, zero substantive source-text differences. This is not proof of exhaustive source coverage. Knowledge cohesion findings: declaredOwnershipProtocol duplicates PROT-035–039; exposureProtocol includes state-machine implementation examples; subscriptionProtocol includes execution-response vocabulary. Reconcile these through authoritative references and independently discoverable knowledge, preserving source meaning and checking current implementation before changing examples. Unnumbered source coverage, catalog relationships, KPA consumption and authority transition remain open.

### Package 01.2 — reconciliation progress

- Removed duplicated ownership rules from declaredOwnershipProtocol; separated state-machine and Messenger outcome knowledge from exposure and subscription supplements.
- Enriched lifetime, discovery, styleset, taxonomy, evolution, presentation, API and settings knowledge. Presentation resolution and asynchronous notification guarantees checked against PresentationResolver, Workspace, Orchestrator and StateMachine source.
- Reviewed seven additional PROTOCOOOL clusters: identity, relations, values, behavior, composition, subscriptions and contextual evolution. Open target-design questions remain explicitly open.
- Corrected the navigation example's EntryOrchestrator source path. Legacy examples and remaining implementation notes still require reconciliation; source inspection is not runtime verification.
- Character knowledge separately enriched with maintainer-approved wäh-wäh semantics.
- No executable behavior or contracts changed. Semantic registration/reference checks, KPA baseline comparison, tests, full reverse coverage and authority transition remain pending.

### Package 01.3 — verification evidence

Baseline 317bb353: CI run 49530136795, 52/52 KPA tests, 1595 compatible, 0 incompatible, 13 indeterminate. Candidate 95fd7c3: CI run 49539391798, all steps passed, 53/53 KPA tests, 1616 compatible, 0 incompatible, 13 indeterminate. Generated protocol documentation synchronized after initial CI failure. Seven enriched concepts resolve by identity with expected content and resolved outgoing relationships in knowledge-only mode. Problem-keyword discovery regression added; execution pending. This verifies static catalog retrieval, not autonomous AI reasoning or exhaustive normative coverage. Authority transition remains gated on reverse coverage and remaining knowledge ownership reconciliation.

### Authority disposition for subsequent packages

| Knowledge category | Intended authoritative source | Current disposition |
| --- | --- | --- |
| Approved architecture and protocol | Registered AD, ARCH and PROT concepts and reconciled supplemental concepts | Numbered coverage verified; retain normative documents for remaining unnumbered material and conflicts |
| Contribution rules and patterns | Registered development principles and patterns | Retain CODING_GUIDELINES.md and IMPLEMENTATION_PATTERNS.md pending coverage and example verification |
| Engineering methodology and delegated authority | Registered methodology and collaboration concepts | Retain existing normative instructions; extend in Packages 03 and 04 |
| Bootstrap, fallback and execution commands | AGENTS.md and operational documentation | Retain directly accessible instructions; avoid requiring successful application startup |
| Supported declaration syntax | Actual validators, schemas and implementation | Retain as technical authority; illustrative examples are not independent syntax authorities |
| Learning paths and diagnostic guidance | Registered learning concepts and diagnostic playbooks | Educational interpretation; reference normative rules rather than override them |
| Assignment intent, scope and acceptance | Approved issue/design and future JSON blueprint | Assignment-specific authority within established architecture |
| Implementation evidence | Revision-bound source, tests, KPA and runtime observations | Never substitute evidence of compatibility for functional acceptance |
| Historical decisions and migration evidence | Revision-bound ledgers and decision records | Preserve provenance and historical status |

Package 02 can proceed on the verified catalog without globally transferring normative authority. Do not remove normative source text or change AGENTS.md authority instructions until outstanding coverage is reconciled. Learning paths must distinguish approved architecture, current implementation, target design and unresolved questions.

## Approved evolutionary engineering cycle — Package 03 entry

AE-07 (maintainer approved): Idea is an unnumbered starting point, accepting structured or unstructured input. Three iterative steps: Design (human + AI, self-iteration, requirements and architecture), Implement & Verify (AI engineer, executable architecture and fulfillment with integrated KPA and functional verification), Review & Evolve (human + AI, acceptance and new opportunities). Existing five maturity phases remain engineering disciplines mapped 1–2 to Design, 3–4 to Implement & Verify, 5 to Review & Evolve; do not introduce routine approval interruptions. Consequential unapproved decisions return to Design.

AE-08 (maintainer approved): Kuinu Blueprint is the name of the AE-06 handover artifact. One agreed design, AI-optimized JSON and a human visual projection; standardized execution prompt. Schema remains Package 04 work.

AE-09 (maintainer approved): Creative Evolution embraces new ideas emerging from experience with a working solution. Distinguish correction of agreed behavior, refinement and new functional intent. The return arrow from Review & Evolve to Design carries a light bulb and the exact caption “YAY! Just one more thing... :D🍕”. The initial Idea also carries a light bulb. Academy spans all three steps with bidirectional knowledge exchange; validate contributions before promoting them to authoritative knowledge. Website tabs: Idea, Design, Implement & Verify, Review & Evolve.

Package 02: Academy registered, seven foundation modules, five advanced cases, perspective lesson, compact bootstrap and AGENTS integration; CI 49541775675 passed at d88da2e. Practical pilot replaces immediate repeated benchmark runs: implement the Engineering Approach subpage using Academy, governance and Blueprint after Packages 03–04. Retain controlled experiment protocol as optional later evidence. No measured performance claim.

Package 03 starts with explicit scope authority and resolution precedence, followed by semantic cycle and Creative Evolution concepts, methodology mapping, handbook enrichment and verification. Existing normative authority remains in force until reconciled. Application-page work has begun: the Engineering Approach subpage and landing-page implementation exist; browser acceptance, full website consistency and inventory reconciliation remain open.

### Review & Evolve engineering reflection — visual cycle

Validated observations:
- The Academy's composition and encapsulation guidance correctly preserved Layout/IC sovereignty and prevented a framework communication workaround.
- KPA and targeted tests provide architectural evidence, but neither proves visual quality or functional acceptance.
- The approved lifecycle and pizza artwork are strong when they are presented at a restrained scale.
- The initial page presentation overused tall explanatory text, repeated borders and dense Blueprint/verification sections. Tab wrapping and the mobile page remained usable but visually secondary to the established documentation language.
- A working server and actual browser screenshots exposed rendered assets, responsive composition and the existing navigation constraints more reliably than source or viewport measurements alone.

Knowledge gaps and concrete difficulties:
- Concept discovery initially returned broad relationship knowledge; targeted KPA discovery by visual, efficiency and verification identities resolved the useful sources.
- Module IDs and concept identities are distinct; the Academy now references concept identities rather than presenting module names as architecture.
- The existing server can stop between browser sessions. Demo operations now require an explicit managed frontend server, readiness check and fresh reload.
- The first browser page inherited a stopped server and showed missing assets; it did not establish an application defect and was replaced by a fresh verified server.
- Several verification results from earlier cycles are revision-bound and could not be reused as a current baseline after further worktree changes.

Efficiency improvements contributed:
- Establish repository state, entry point and server once.
- Start from Blueprint scope and acceptance; query only registered concepts and authentic precedents needed for the next unresolved action.
- Use targeted implementation checks between coherent visual edits and full desktop/laptop/mobile review at delivery.
- Reuse existing page roles and components; return only a framework capability gap to Design rather than modifying the framework for presentation.

Known limitations remain explicit: static server POST 501, pre-existing framework test failures and unverified structural-discovery behavior are not success-shaped evidence. Consequential architectural changes remain outside this presentation scope.

### Separately authorized external blockers

The approved pizza Blueprint did not authorize general framework changes. The maintainer separately authorized exactly two external blocking corrections: (1) retarget the core navigation component's semantic relation from a website-owned concept to the existing framework `visualElementRole` concept, preserving domain sovereignty; and (2) correct laptop navigation stacking locally after identifying the actual hit-test cause. The navigation widget owns both defects: its previous relation crossed into the website domain, and its 65px vertical laptop menu overflowed the 65px header into the later main slot. The authorized correction adds relative positioning and a local stacking level only to the laptop `innerShell`; it does not change global z-order or page behavior. Browser verification at 1024px confirmed the navigation click reaches the requested page. This limited authority is not permission for unrelated framework infrastructure changes.

Current verification snapshot: website/Academy focused tests pass 15/15; KPA tests pass 77/77. Full regression passes 148/159, with 11 failures in Collection (5), component documentation/catalog (1), LayerDeclaration (1), Pizza Architecture PoCs (1) and StructuralDiscovery (3); their status against an unmodified baseline is not established, and runtime structural-discovery behavior remains unverified. The same KPA analyzer comparison reports baseline 1,693 compatible / 0 incompatible / 13 indeterminate and candidate 1,774 / 0 / 15; 88 findings added, 5 removed, 0 changed, 2 ambiguous and 0 new incompatibilities. Coverage is 109 to 120 parsed files and 269 to 326 compatibility checks. At 1440x900, the existing screen navigation shell has 10px horizontal overflow; it is outside the laptop-only authorization and remains open. No Markdown has been archived and the normative authority transition remains approval-gated.

Current Markdown census: 25 files (four at the repository root and 21 under docs/, including four legacy documents). This is a file census only; substantive statement classification across active Markdown remains incomplete. Numbered rule coverage is not complete knowledge coverage or authority-transition readiness.

### Markdown source review — DEVELOPMENT_METHODOLOGY.md

The primary cycle maps to `developmentApproach`, `engineeringCycle`, `creativeEvolution` and `executionAuthorization`; phases 1–5 map to the five `developmentPhase*` concepts; cross-phase rules map to `crossPhaseRules`; issue operation maps to `issueLifecycle` and `aiIssueExecution`; continuous changes map to `continuousRefinement`; Blueprint meaning maps to `kuinuBlueprint`; and current normative source status maps to `aiAuthority`, `semanticBootstrapTarget` and `semanticAuthorityTransition`. The existing concepts preserve the section obligations and exit criteria. Added the source's not-yet-represented whole-application maturity and avoid-repeating-agreed-work guidance to `developmentApproach`; no new concept was needed. This is one document-level mapping, not completion of the repository-wide inventory. Keep the Markdown source active until the global transition gate and maintainer approval.
