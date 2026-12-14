# Semantic self-description — foundational increment

Sources: PROTOCOOOL.md AD-01–AD-15, ARCHITECTURE.md, EntityDeclaration.js, ModuleRegistry.js and core structured comments. The foundational concept declarations are descriptive and do not alter executable contracts.

## foundations

- `entity`
- `concept`
- `component`
- `identity`
- `declaration`
- `fulfillment`

## knowledge

- `semantics`
- `property`
- `relation`
- `provenance`
- `authoritativeSource`
- `deterministicResolution`
- `declarativeBaseline`
- `contextualEvolution`

## structure

- `domain`
- `registration`
- `instance`
- `layer`
- `composition`
- `ownership`
- `cardinality`

## governance

- `authorization`
- `discovery`
- `sovereignty`
- `exposure`

## Remaining migration

- Reconcile identities against the complete application catalog and relocate general relationship vocabulary without duplicate root domains.
- Add explicit relations and inverse vocabulary; enrich framework classes without changing executable layers.
- Reconcile normative rules, development knowledge and documentation; retain original sources until coverage is verified.
- Run KPA and runtime tests. This increment has not been runtime verified.

## Normative architecture increment

AD-01–AD-15 are represented in `kuinu.framework.decisions` as `protoDecision01`–`protoDecision15`. Decision text is preserved from the approved table (inline Markdown formatting removed). These are normative target statements, not evidence of implementation or KPA coverage. Original source remains until migration reconciliation. Validator mappings and protocol-rule extraction remain pending.

## Numbered protocol rules

All 46 PROT-001–PROT-046 statements are registered under `kuinu.framework.rules` in 12 topic domains. Indented normative qualifications are retained. Topic-level decision and implementation references are investigation pointers, not verified enforcement mappings. Unnumbered normative prose, examples, conflicts with target decisions, and diagnostic-level KPA mappings remain to be reconciled. Original PROTOCOL.md remains authoritative pending review.

## Development knowledge foundation

The maintainer approved five development approaches, shared human/AI knowledge, diagnostic workflow, knowledge sovereignty, efficiency, independent execution authorization and evidence-based verification. Initial entities are registered under `kuinu.development`. Existing five-phase methodology and issue lifecycle remain applicable to substantial development; detailed migration, playbooks, anti-patterns and KPA capabilities are pending. No tool capabilities or verification are implied.

## Development guidelines, methodology and patterns

Migrated CG-01–CG-16 plus CG-11.1, five maturity phases with explicit exit criteria, cross-phase rules, persistent issue lifecycle and continuous refinement, IP-01–IP-09 plus caller-authorized domain visualization, and nine approved anti-patterns. Source text and historical status retained; CG-11.1 extraction obligations, legacy examples and source paths require reconciliation. No runtime or KPA verification performed.

## Diagnostic playbooks

Eight structured problem-specific playbooks under `kuinu.development.diagnosis` describe symptoms, ordered investigation steps, verification criteria and references to rules, decisions, implementation authorities and anti-patterns. They are guidance, not executable diagnostic procedures or claims of KPA coverage. Runtime and KPA verification deferred by maintainer.

## KPA and AI development knowledge

Migrated six documented KPA topics, seven capability descriptions (existing versus proposed distinguished), eight AI operational sections, semantic-first bootstrap target and independent analysis/test guidance. Historical experiment evidence remains in original documents, not current verification. Existing AGENTS.md bootstrap remains authoritative until semantic consumption is implemented and verified. No new KPA commands or runtime changes introduced.

## Consolidation increment

Migrated all 48 ARCH rules and nine supplemental protocol sections. Added five target design entities for authority transition, CG-11.1 reconciliation, KPA consumption, diagnostic mapping and consolidation checks. Known discrepancies: older protocol describes cumulative settings as future while Package 6 defines effective settings; older generic functional-layer state-machine wording must be reconciled with AD-14 behavioral-only requirement; legacy ownership and subscription examples require source review. No source authority switched. Generic refersTo links are intentionally retained until relation vocabulary and catalog checks can be performed. Remaining unnumbered architecture/protocol prose, full catalog collision checks, relationship precision, runtime and KPA execution remain outstanding. This is a partial consolidation, not completion of verification.

## Package 16 — catalog integrity increment

Extended existing SemanticReferenceAnalyzer with shared concept declaration validation, registration identity checks, missing concept file diagnostics, relation vocabulary and reciprocal inverse checks, and explicit incomplete coverage. Added focused regression fixtures. Existing foundational fallback vocabulary is retained for compatibility. No runtime changes. Full catalog execution, correction of actual findings, source coverage and relationship refinement remain outstanding until evidence is obtained.

## Package 16.1 correction

Local maintainer baseline: 973 semantic references, 487 vocabulary checks, 285 indeterminate findings, three failing tests. Corrected entity-only ancestor handling using shared entity validation and deterministic signed numeric literal extraction (state priority -1). Updated outdated concept fixture identities. Legacy declarations remain explicitly unresolved; no runtime changes. Awaiting test and full analysis rerun.

## Package 16.2 verification and fixture reconciliation

Maintainer local execution at 06f6a8f: 34/37 tests passed; 1467 compatible, 0 incompatible, 14 indeterminate findings; 979 semantic references, 493 vocabulary checks, catalog incomplete false. Remaining three failures assert obsolete PizzaSelector authorization or Collection declaration/provider structure. Updated assertions to current explicit authorization, static data model and named action, retaining private UI provider resolution coverage. Awaiting rerun; browser smoke test outstanding. Remaining indeterminate sites: three UI, seven fulfillment types, four subscription arguments. No analyzer or runtime changes in this fixture correction.

## Package 17 — knowledge query increment

Maintainer verified d3cb3b6: 37/37 tests, 1467 compatible, zero incompatible, 14 indeterminate. Added shared semantic catalog output and deterministic lexical Discover and exact Describe commands, with direct relationship resolution, contracts and source evidence. Query output JSON in both format modes for this increment. No runtime changes. Revision provenance, richer reverse traversal and CLI regression verification remain outstanding. Existing Analyze output unchanged by design; rerun required.

## Package 17.2 — semantic navigation

Discover returns bounded 240-character summaries, knowledge kinds, source evidence and deterministic lexical ranking with symptom and identity phrase weighting. Optional --kind and --limit filters; available kinds derived from catalog. Describe includes incoming declared edges only when target resolves uniquely; no synthetic inverse declarations. Query reports Git HEAD and working-tree dirty status when available (not a content snapshot or per-file provenance). JSON output retained. Added targeted regression fixture; execution pending. No runtime or Analyze changes.

## Package 18.1 — Explain

Maintainer verified 7647fb5: 39/39 tests, 1467 compatible, zero incompatible, 14 indeterminate, clean revision and knowledge navigation demonstrated. Added explicit mappings from emitted diagnostic codes to registered diagnostic playbooks, with original non-compatible findings, counts, semantic guidance and direct related knowledge. Mappings are operational guidance, not root-cause inference. Unknown codes remain unresolved. Schema and Compare remain pending; no runtime changes. New tests not yet executed.

## Package 18.2 — structural Schema increment

Extracted existing EntityDeclaration and LayerDeclaration key allowlists into immutable shared DeclarationConstraints, consumed directly by validators and KPA --schema. No intended validation behavior changes. Schema reports structural coverage only, not complete procedural validation; additional required fields, enums, value and reference constraints remain to be exposed. Schema describes installed validators, rejects alternate --root. Regression and browser verification pending.

## Package 18.3 — Compare

Maintainer verified 1bc273d: 41/41 tests, 1467 compatible, zero incompatible, 14 indeterminate, both Schema queries demonstrated. Compare reconciles Analyze JSON reports of identical scope using heuristic context identities excluding source coordinates, retains added/removed/status changes and ambiguous repeated sites, reports coverage differences. Removed findings are not proof of correction. CLI --compare baseline.json --candidate candidate.json; exit 1 for candidate incompatibility, 2 for invalid input, otherwise 0. Existing Analyze report provenance remains optional. Tests pending. No runtime changes. Extended Schema and semantic-first bootstrap remain pending.

## Package 19 — semantic-first operational bootstrap

Maintainer verified 64a2dc7: 43/43 tests, 1467 compatible, zero incompatible, 14 indeterminate; identical reports reconcile all 1481 findings without coverage changes. AGENTS.md now selects a task approach and uses KPA discovery before targeted normative/source reading. AI_DEVELOPMENT.md reconciled for targeted bootstrap; substantial-work issue governance and approval boundaries retained. Updated capability status and Analyze revision metadata. Original normative documents remain authoritative; no claim of complete semantic consolidation. Copilot experiment, browser checks and candidate regression verification pending.

## Blocker-first correction refinement

Maintainer verified Package 19 at 5dfdb4c: 43 tests passed, clean revision metadata and 1481 identical findings, zero candidate incompatibilities. Copilot experiment exposed startup-blocker prioritization overhead. Refined correctionApproach and diagnosticWorkflow, AGENTS.md and AI_DEVELOPMENT.md to prioritize reproduction, authoritative cause, authorized correction and immediate retest. Preserve scope and baseline/final verification. No runtime or KPA algorithm changes. Candidate verification pending.
