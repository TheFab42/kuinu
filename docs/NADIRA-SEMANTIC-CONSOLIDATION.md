# Nadira Semantic Engineering — Package 02: Knowledge consolidation

Issue [#24](https://github.com/TheFab42/kuinu/issues/24), draft [PR #25](https://github.com/TheFab42/kuinu/pull/25); Package 02 baseline `06f455dafcdbeaca376027cab37e7685e41fa0ae`. The maintainer approved the initiative design direction and bounded knowledge consolidation. The original normative documents remain authoritative. This increment changes registered knowledge and source relationships, not executable contracts, policies, access, publication, or Academy behavior.

## 1. Numbered normative coverage

Run from the repository root:

```sh
node scripts/audit-semantic-coverage.mjs
node --test tests/kpa/semantic-coverage.test.mjs
```

The audit reads both actual registered domain models, resolves each concept declaration and compares the numbered source statements to registered rule/decision/guideline IDs and source paths. Its machine-readable rows identify source line, file, registered concept and status. It ignores standalone fenced examples and normalizes whitespace, bold markers and inline backticks only. It fails for absent, changed, ambiguous or misattributed numbered statements or duplicate qualified concept registrations. Short-name collisions across distinct sovereignty domains are reported separately, not treated as duplicate qualified identities. This is a source-correspondence test, not semantic equivalence, authority, conformance or general natural-language inconsistency detection.

| Source | Baseline matched | Candidate matched | Authority |
|---|---:|---:|---|
| ARCHITECTURE.md (ARCH-001–048) | 48 | 48 | Current architecture |
| PROTOCOL.md (PROT-001–046) | 46 | 46 | Current normative protocol and implementation notes |
| PROTOCOOOL.md (AD-01–15 table) | 15 | 15 | Approved target decisions; distinguish implementation checkpoints |
| CODING_GUIDELINES.md (CG-01–16, CG-11.1) | 17 | 17 | Contribution rules |
| **Total** | **126** | **126** | No cutover |

All 126 numbered statements already had corresponding semantics at the baseline. No numbered statement was rewritten or re-registered. Registered concepts: 414 → 416, no duplicate qualified or ambiguous short identities at this revision. The audit excludes unnumbered passages, illustrative declarations, source examples and test evidence. Source correspondence does not prove runtime fulfillment.

## 2. Knowledge graph delta

| Scoped knowledge | Consolidation |
|---|---|
| ARCHITECTURE §1 | Register `kuinu.framework.architecture:frameworkArchitectureScope` from the exact purpose/scope passage, with source and migration-status metadata. |
| ARCHITECTURE §3 (before ARCH-013) | Register `kuinu.framework.architecture:frameworkArchitectureTaxonomy` from the exact unnumbered taxonomy passage; link the four fundamental roles, composition/rendering and infrastructure concepts. Future Interface remains a direction, not a runtime guarantee. |
| Framework role concepts | `orchestratorRole`, `interactionRole`, `apiRole`, `collectionRole`, `workspaceRole`, `visualElementRole` now reference their relevant registered rules and taxonomy. Remove the repeated four-role/agentic/interface taxonomy explanation from Workspace's description; retain its Workspace-specific guidance. |
| Documentation concepts | All ten Components topics plus `frameworkDocumentation` and `kuinuFramework` reference the relevant framework semantics; their website-domain meaning and ownership remain intact. |
| Landing page | `frameworkIntroduction` and `architecturePrinciple` reference the framework scope/taxonomy as applicable. |

These are ordinary registered concepts and existing `refersTo` relations. No new relationship vocabulary, duplicate authority, publication flag or domain-access rule is introduced. KPA Describe can traverse from the application-specific explanation to its normative context. Public availability, field eligibility and rendering are separate Package 05 decisions.

## 3. Discrepancy and unfinished migration ledger

This inventory is deliberately source-bounded. The numbered coverage matrix is exhaustive for the four numbered formats above; the following unnumbered and presentation families have been reviewed at section/topic level, not proven equivalent sentence by sentence. An unresolved row remains a review task, not an invitation to select one competing interpretation silently.

| ID | Source / gap | Candidate identity or evidence | Disposition / next action |
|---|---|---|---|
| C01 | ARCH §1 and §3 taxonomy; scattered role definitions | `frameworkArchitectureScope`, `frameworkArchitectureTaxonomy`, role concepts, ARCH-013–016 | Consolidated source passages and links in this increment. Source authority unchanged. |
| C02 | ARCH structural vs semantic discovery, declared ownership, domain membership; PROTOCOL §10 | `structuralDiscoveryProtocol`, `declaredOwnershipProtocol`, `domainProjectionProtocol`, `instanceLifetime`; registry and Gate tests | Registered coverage exists; verify individual unnumbered guarantees against original passages and runtime evidence before source retirement. |
| C03 | ARCH §8 describes Layout IC as proposed; implementation patterns include Layout IC approaches | `implementationPattern10`, actual examples and source | Review supported patterns vs architectural guarantee; do not declare target fully implemented. |
| C04 | ARCH §9 and PROTOCOOOL status refer to future graph migration although graph projection and semantic query operations now exist | `SemanticGraph`, `KnowledgeResolver`, semantic Gate/registry tests | Distinguish implemented projections from richer future contextual resolution; reconcile stale status wording through approved authority change. |
| C05 | ARCH status mentions AD-01–13; PROTOCOL/PROTOCOOOL headers mention AD-01–14, but table contains AD-15 | Table and registered `protoDecision15` | Stale ranges, not absent rules. Verify approval provenance before updating historical status headers. |
| C06 | ARCH §12 names DECISIONS.md, absent from this checkout | PROTOCOOOL decision table; current issue and Blueprint ledger | Broken source reference; propose persistent decision management in Package 06; don't invent historical decisions. |
| C07 | PROTOCOL unnumbered declaration/registration/knowledge resolution, subscriptions and exposure, presentation/admission/reveal, settings, services, cross-composition examples, destruction and package 6 | Registered supplemental protocol concepts; `presentationResolution`, `stylesetProtocol`, `dataResolution`, existing source/tests | Compare each guarantee and example separately; keep runtime facts distinct from normative rule text. ARCH-031 and PROT-010 require careful distinction of data callbacks from behavioral commands when explaining them. |
| C08 | PROTOCOOOL unnumbered reference declaration, Holy Oven, entity/relation/value examples, composition and implementation checkpoints | Registered AD decisions, common knowledge model, actual declarations and tests | Illustrations explain targets, checkpoints document historical implementation. Do not turn either into current guarantees without verification. |
| C09 | CG-11.1 mandates structured source comments extracted into component documentation, while future pages must use runtime semantics | `scripts/generate-component-details.mjs`, `componentDetails.js`, actual class source | Comments remain authoritative as specified; agree reconciliation of source comments and semantic publication, then verify every migrated responsibility/operation. Don't simply delete the generated catalog. |
| C10 | Engineering methodology, patterns, AI engineering instructions and KPA guidance | `kuinu.development` concepts: methodology, patterns, approaches, verification, diagnosis, collaboration, learning | Existing coverage is partial; map remaining prose/examples to stable identities and reconcile Academy PR #23 separately in Package 03. AGENTS.md and AI_DEVELOPMENT.md remain operational instructions, not superseded by curriculum. |
| C11 | REQUIREMENTS.md, CURRENT_STATE.md, RUNTIME.md and implementation checkpoints | Existing requirements, implementation/evidence links where registered; source and tests | Keep approved intent, historical status and observed implementation separate. Package 06 owns requirements management; no backlog disposal or history rewrite. |
| C12 | Canonical cultural ownership vs website-specific use | Existing character/food/tradition concepts; website and demo domains | Keep registrations unchanged. Shared framework culture vs local tradition is a separately agreed Package 03 sovereignty decision. |
| C13 | Presentation content duplicated in views and generated catalog | Publication inventory below | Package 05 vertical slice and follow-on migrations; no runtime content changes yet. |

## 4. Runtime publication inventory

Paths below are relative to `public/domains/webPage/` unless stated otherwise. Each row separates explanatory knowledge from presentation affordances and evidence. The Package 01 topic matrix remains the detailed starting point for the ten Components topics. This broader inventory names primary website surfaces, not a literal inventory of every string.

| Consumer / source | Content to reconcile or publish | Keep separate |
|---|---|---|
| `landingPage/interactionComponents/LandingPage.js` | Framework introduction, principles, architectural claims and explanation; use scope, principles and verified sources | Hero layout, artwork, navigation, visual labels |
| `frameworkDocumentation/interactionComponents/BigPicturePage.js` | Layer descriptions, architectural explanations, links to topics; scope/taxonomy and related roles | Interactive diagram, layer selection, navigation |
| `frameworkDocumentation/interactionComponents/ComponentsPageIC.js` (topic fulfillment 173–227) | Ten hardwired titles/descriptions/responsibility arrays; existing topic relations now point to core knowledge | Topic selection and IC contracts |
| `frameworkDocumentation/interactionComponents/DocumentationPageIC.js` | Actual displayed responsibilities via `#documentedResponsibilities` (129–136), protocol explanations and component detail sections | Escaped rendering, example navigation, interaction controls |
| `frameworkDocumentation/interactionComponents/componentDetails.js` and `scripts/generate-component-details.mjs` (repository root) | Generated source-comment component responsibilities, declared operations, protocol and special-topic explanatory content; migrate actual owning sources, not just this mirror | Generated source-derived evidence until CG-11.1 changes |
| `frameworkDocumentation/interactionComponents/exampleSources.js`, `playbookSources.js`, `protocolSourceSections.js` | Revision-bound examples, playbooks and source extraction, including distinctions between knowledge and fulfillment | Source viewers and authentic examples; do not relabel illustrative code as normative knowledge |
| `frameworkDocumentation/interactionComponents/ProtocolPage.js` | Protocol guarantees, explanatory text, participant/layer distinctions and reader | Layout, diagrams, expandable reader; preserve actual source distinctions |
| `frameworkDocumentation/interactionComponents/AIContentPageIC.js` | AI interaction, knowledge model, agent/prompt and KPA explanatory content (including discovery scenarios) | Illustrations, destinations and navigation; actual KPA capabilities need source verification |
| `frameworkDocumentation/interactionComponents/EngineeringApproachIC.js` | Engineering method and stage descriptions, Academy and Blueprint guidance | Current Blueprint data, acceptance evidence, demo lifecycle |
| `interactionComponents/DemosPageIC.js` | Demo descriptions and architectural/pattern claims; link to scoped example concepts | Fictional dialogue, interactive and operational demo labels, executable behavior |
| Runtime Explorer (registered explorer components) | Introductory/help prose explaining graph, domain and ownership views | Actual runtime graph, inspector, dynamic read-authorized queries; preserve functionality |

The Components page uses a generated priority path: documented responsibilities first, then documented child component responsibilities, only then the supplied fallback. Migrating only the parent's text will **not** migrate all displayed knowledge. The publication pilot must account for both description and the currently rendered responsibilities. Automated inventories of presentation strings alone cannot decide which are normative, implemented, illustrative or local UI.

### First publication vertical slice (proposed; separate scoped approval)

Choose Orchestrator as a single topic. Existing `orchestration` (website domain) refers to `orchestratorRole` and `architectureRule013` (framework domain); the `Orchestrator` class and structured documentation are separate implementation evidence.

1. Define an ordered publication selection and explicit source-owner-approved audience/field eligibility; preserve existing read authorization and no confidential data in publicly served files.
2. Review the exact responsibilities rendered from structured comments and their relation to ARCH-013 and actual code. Agree a canonical source and CG-11.1 treatment without rewriting normative text to match the implementation.
3. Specify a scoped Blueprint for owner-mediated, exact-identity resolution through EntryOrchestrator and ComponentsPageIC, with DocumentationPageIC rendering declared input. Reuse only verified authorized operations; no semantic API access from ICs.
4. Prove an edit to the approved semantic description/selected responsibilities propagates to both KPA description and the website on reload, without presentation edits. Test missing/ambiguous/denied/ineligible/stale values, escaping, no fallback to duplicate copy, and unchanged interactions. Approve the remaining topics only after the slice passes.

No publication eligibility flags or runtime content providers have been added in Package 02.

## 5. Verification and exit gate

The baseline and candidate were analyzed using the installed repository KPA and actual checked-out files. See issue #24 and PR #25 for final exact-revision evidence and the remaining gate. The current increment does not eliminate all unnumbered duplication, prove every runtime claim or replace any normative source. Complete the relevant source reconciliation before an authority cutover; Academy work can reuse the verified numbered and role knowledge after separately scoping and reconciling PR #23. No release, deployment, merge or code/contract changes are implied by this increment.

| Check | Baseline | Candidate |
|---|---:|---:|
| KPA compatible findings | 1,781 | 1,849 |
| KPA incompatible findings | 0 | 0 |
| KPA indeterminate findings | 15 | 15 |
| Semantic reference checks | 1,108 | 1,176 |
| Semantic vocabulary checks | 521 | 542 |
| Registered classes / unavailable registrations | 121 / 0 | 121 / 0 |
| KPA test suite | 77/77 | 81/81 |

KPA compare: 1,796 unchanged, 68 added compatible, 0 removed, 0 changed, 0 ambiguous, 0 new incompatible. Semantic catalog incomplete: false in both reports. All 162 top-level JavaScript tests pass using `node --experimental-vm-modules --test tests/*.test.mjs` (Node v24.24.0). Blueprint revision 2 passes the existing validator. The 15 indeterminate findings are not resolved by this increment; no browser, backend integration or production deployment was performed.
