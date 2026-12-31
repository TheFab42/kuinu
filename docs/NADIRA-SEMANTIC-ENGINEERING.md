# Nadira — Semantic Engineering: Package 01 design

**Status:** proposed design, pending maintainer approval; no new normative or executable guarantees.  
**Initiative:** [#24](https://github.com/TheFab42/kuinu/issues/24), related [Kay #20](https://github.com/TheFab42/kuinu/issues/20) and [Academy #22 / PR #23](https://github.com/TheFab42/kuinu/pull/23).  
**Baseline:** main `272773984e5a591f1ef4b654bead30f871a5ddd0`.  
**Requirements, decisions and acceptance:** [initiative Blueprint](../blueprints/nadira-semantic-engineering.blueprint.json), revision 1. This document is the evidence and interpretation for that design, not a competing specification. The proposed concrete names below are not registered concepts yet.

## 1. Actual starting point

The two domain model manifests at the baseline declare 278 Core and 136 demo/application concept registrations (414 combined; no overlapping concept registration IDs across those two manifests). Counts are manifest entries, not a verified complete runtime graph or proof that every file/reference resolves. No full checkout, KPA analysis or browser test was available for this design review.

| Area | Baseline evidence | Reuse / gap |
|---|---|---|
| Common knowledge | `public/kuinuCore/EntityDeclaration.js`, `SemanticGraph.js`, `SemanticIdentity.js`, `KnowledgeResolver.js`; PROTOCOL §1–2; PROTOCOOOL AD-01–06/12–15 | Concept and executable entity share identity, semantics, properties, relations. Typed registration/class/layer/instance nodes and canonical entity relationships already exist. Keep file-based declarations and runtime projection; no new graph, executable concept type or DB. |
| Framework sovereignty | `public/kuinuCore/kuinuDomainModel.json`: `kuinu.framework.*`; `knowledgeSovereignty`, `semanticAuthorityTransition` | 15 architecture decisions, 48 architecture rules, 46 numbered protocol rules and supplemental rules are already registered. `docs/SEMANTIC-SELF-DESCRIPTION.md` and AGENTS explicitly retain original normative authority pending consolidation. Reconcile before switching; not all semantic records are current truth. |
| Engineering knowledge | `kuinu.development.{principles,approaches,methodology,collaboration,verification,patterns,antiPatterns,diagnosis,analysis}` | Standards, creative evolution, evidence, KPA capabilities, approaches and permission rules already exist. Reference them, do not author a parallel curriculum. |
| Academy | `public/kuinuCore/concepts/development/learning/aiArchitectureLearningPath.json`; `AGENTS.md` | Eight embedded modules: mentalModel, participants, protocol, perspectives, compositionCommunication, resolution, engineering, visualDesign. Five advanced cases and an independent perspective lesson. Existing learning path has `knowledgeKind=learningPath`, ordered embedded modules, exercises, expected reasoning and references; distinguish module from skill and role. #22 has separate applied cases on its branch: reconcile accepted PR #23 changes before migration, preserve both existing and accepted exercises. |
| Tooling | `tools/kpa/engine/KnowledgeCatalog.js`, `SemanticReferenceAnalyzer.js`, `tools/kpa/analyze.mjs` | Discover / Describe already retrieve a static catalog, source evidence, kinds, incoming/outgoing relationships and contracts; reference/vocabulary/inverse checks exist. New role/pathway resolution is a consumer of the catalog, not a second analyzer. KPA static access is repository access, not browser/runtime authorization. |
| Requirements | `docs/REQUIREMENTS.md`, `docs/AI_DEVELOPMENT.md` §09, `docs/KUINU-BLUEPRINT.md`, `tools/blueprint/blueprint.schema.json` | Existing issue ledger, approved requirement statements, Blueprint authority, revision, decisions, acceptance and internal reference validation. Missing cross-assignment persistent semantic requirement/intent traceability; preserve current issue process until deliberate migration. |
| Application and fraternity | `public/config/domainModel.json`, `public/domains/characters/`, `public/domains/pizza/` | Existing characters, culture (holyOven, holyCoffee, npg, pizzaFirst), language (fauAlgebra), Pizza concepts and collaborators are real registered entities. Reuse these, no parallel "Fraternity" content copy. Their current ownership and read policies are application-scoped; portability decision required before sharing across apps. |
| Publication | `public/domains/webPage/frameworkDocumentation/interactionComponents/ComponentsPageIC.js`, `DocumentationPageIC.js`, `componentDetails.js`; `public/domains/webPage/orchestrators/EntryOrchestrator.js` | Ten topic descriptions and responsibility lists are inline contract fulfillment in ComponentsPageIC; DocumentationPageIC already receives topic/title/description/responsibilities through values, but imports generated component-details/exemplar content. Existing website-local concepts describe topics, e.g. orchestration and kuinuFramework, overlapping but not always synonymous with framework role concepts. Migrate by meaning and source, not name alone. |
| Experience | Academy exercises, `developmentEvidence`, issue/Blueprint acceptance | Assessment rubrics, individual competency/evidence relationships and curated training exports are not established by the inspected baseline. No performance claim. |

Source links (revision-bound): [Core manifest](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/kuinuCore/kuinuDomainModel.json), [application manifest](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/config/domainModel.json), [current learning path](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/kuinuCore/concepts/development/learning/aiArchitectureLearningPath.json), [Components page](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/domains/webPage/frameworkDocumentation/interactionComponents/ComponentsPageIC.js), [shared topic IC](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/domains/webPage/frameworkDocumentation/interactionComponents/DocumentationPageIC.js), [resolver](https://github.com/TheFab42/kuinu/blob/272773984e5a591f1ef4b654bead30f871a5ddd0/public/kuinuCore/KnowledgeResolver.js).

## 2. Semantic architecture (SE-D01, D02, D04)

One universe, multiple perspectives. Registration domain identifies sovereignty and discovery scope; it is not the same as an Academy category, webpage section, conceptual topic or backlog group. A concept has one stable intrinsic ID with explicit registration; components retain their independent declarations and instance types. No speculative move, alias, duplicate or identity renaming simply to achieve a pretty tree.

A navigable view may expose Framework → Academy / Architecture / Engineering (standards, requirements, implementation, tools) / Fraternity and Application → Architecture / Context & Fraternity / Domains / CI-CD / Visual design. Domain perspectives recur in their own scope. This is a semantic selection of referenced entities, not a second Domain Model.

Use the common four sections `identity`, `semantics`, `properties`, `relations`. Existing `knowledgeKind` is a catalog kind, not a new executable type. Candidate kinds (reconcile existing names before registration):

| Kind | Sovereign meaning | Required information / links |
|---|---|---|
| academyModule | A reusable learning unit | Objective; referenced authoritative concepts; authentic example/exercise(s); misconceptions, assessment references |
| academySkill | A demonstrated ability | Observable outcome, knowledge/prerequisites, assessments; not a duplicate concept explanation |
| learningPath | Ordered journey | Reference independently identified modules; declared prerequisites; scope and completion checks. Preserve aiArchitectureLearningPath identity. |
| engineeringRole | A responsibility/perspective | Role purpose, required pathways/skills, expected outputs, authority boundaries and escalation; not an access grant |
| idea / requirement / assumption / constraint / decision / acceptanceCriterion | Intent or rationale of the owning scope | Source, disposition, affected stable identities, provenance, alternatives and verification references |
| publicationPerspective | Approved audience-facing selection | Ordered sections referencing canonical entities and field selectors, display labels/ordering only where needed; publication eligibility distinct from discovery |
| assessment / engineeringExperience / competency | Evidence of ability | Skill/role, assignment scope, baseline/revision, exercise/outcome, evaluation/reference, reviewer, limitations |
| terminology / tradition | Contextual culture | Meaning and audience/scope, relates to existing subjects; no normative override |

Use existing relation types when their meaning matches: `requires` / `requiredBy` for prerequisite, `refersTo` / `referredBy` for reference, `constrains` / `constrainedBy` for constraints, `fulfills` / `fulfilledBy` for fulfillment, `implements` / `implementedBy`, `validates` / `validatedBy`, `specializes` / `specializedBy`. Some shared vocabulary presently lives in `kuinu.knowledge` in the demo domain model. General vocabulary needed in external applications must be reconciled and made available without duplicate intrinsic IDs. Do not assume imports or global read access from naming alone.

Candidate additional relations (only after checking whether existing semantics suffice): `includesModule` (path membership with ordered target declaration), `developsSkill`, `assessedBy`, `affects`, `supersedes`, `conflictsWith`, `publishes`. Define directions, valid endpoint kinds, inverse meaning and integrity checks; register missing relation concepts once; store each semantic edge at its authoritative source. Derive reverse lookup rather than maintaining mirrored edges. Preserve order at the source where meaningful; SemanticGraph's sorted edge snapshot is not a curriculum ordering. No self-loops/cycles in prerequisites or supersession; unrelated graph cycles may be valid. An unresolved reference is a finding, not evidence that the intended relationship is false.

**Independent dimensions.** Knowledge kind describes what the entity is. Normative disposition (draft/proposed/approved/rejected/superseded, with explicit approving authority and rationale) describes agreed intent. Implementation evidence (not assessed/not implemented/partial/implemented as observed at revision) and verification evidence (not tested/passed/failed/indeterminate with scope and revision) are independent. Never turn a successful static check into an observation of application behavior. Approval does not mean execution authorization, and role/competency does not override Gate, domain access or the authorized Blueprint.

Keep source and provenance fields as existing typed properties or explicit references; preserve exact authoritative source and revision and distinguish observed / reported / proposed / approved. No sensitive personal or operational data belongs in browser-served semantic files.

## 3. Academy as entrance (SE-D03, D08, D09)

The Academy is a discoverable navigation consumer of shared knowledge. Module identity should survive pathway reuse. Existing exercises move without semantic loss; maintain a compatibility projection for `--describe aiArchitectureLearningPath --brief` and full curricula until all callers and tests are migrated. A registered pathway can reference concepts in multiple domains; only authorized, available knowledge may become context.

Recommended role composition (not final curriculum assignments):

| Role | Mandatory foundation + specialist focus | Expected deliverable / boundary |
|---|---|---|
| Framework Architect | Kuinu mental model; architecture and protocol; decision rationale, semantic governance, impact | Research/architecture decision proposal, condensed revision refresher; approval remains scoped |
| Framework Engineer | Architecture; implementation standards, framework patterns, KPA, verification | Approved framework delta with preserved guarantees and semantics |
| Application Designer | Framework architecture; application/domain context; interaction, visual language, design and requirements | Designed solution/Blueprint architecture and semantics |
| Requirements Engineer | Foundation; application/domain/cultural context; elicitation, requirements, rationale, acceptance, Blueprint | Clarifying questions, stable intent/alternatives and proposed Blueprint; no implementation permission |
| Implementation Engineer | Foundation; patterns, anti-patterns, KPA, testing, deployment and target context | Implement/verify scoped approved Blueprint; maintain affected semantics |

Candidate entrance usage (not an existing CLI/API):

```text
Assume the role of Kuinu Requirements Engineer for Kindergruppe.
Discover the Academy entrance, resolve the required pathways and the relevant
application/domain context. Establish scope and ask the missing requirements
questions before proposing a Blueprint. Retain existing authority rules.
```

A deterministic resolver uses the existing static KnowledgeCatalog at engineering time and the appropriate authorized runtime resolver when applicable. Exact role/target identity, source revision, knowledge coverage and access boundary are inputs. Resolve required paths/modules and their references; detect cycles/unknown/ambiguous references; produce ordered compact references and only needed content with evidence and exclusions, not a dump of all files. Optional material expands on demand. A revision-aware refresher marks changed or unresolved material explicitly; where there is no comparable previous revision, offer a baseline, not a fabricated delta. Only claim context acquired to the extent shown; independent assessment establishes competence. A model must have access to the repository/tool or supplied context, not merely read the prompt. Framework Engineer and Architect do not receive runtime or repo permissions from their titles.

Fraternity remains contextual knowledge. Framework-wide traditions and language can form a shared approved perspective referencing the demo's current character/culture entities. Application and domain traditions stay with their respective owners and can refer to shared concepts. A framework portability review is needed before relocating or importing identities. Resolve culture conflicts in favor of approved normative intent and explicit user preferences.

## 4. Persistent intent, requirement and evidence (SE-D05, D09)

A requirement is a persistent entity about a capability or concept, not a ticket, code line or task ID. Ideas and options can be useful even when not approved. A decision records the rationale, alternatives and approval; acceptance criteria remain independently referenced. Stable IDs need not encode status or sprint. Scope belongs to the domain and authorized assignment.

Illustrative trace (fictional registration-domain example, not a Kindergruppe requirement):

```text
ideaFamilyRegistration --affects--> registrationCapability
        |
        +--refersTo--> proposedOptionA, proposedOptionB
                             |
approvedDecision --refersTo--> selectedOptionA, rationale, approval
        |
approvedRequirement --constrains--> registrationCapability
        |
        +--refersTo--> acceptanceCriterion
        |
component declaration --fulfills--> approvedRequirement
        |
reviewedTestEvidence --validates--> acceptanceCriterion
```

An idea, rejected option, approved decision, implemented fulfillment and passed test can coexist without implying the same truth. The requirement's current approved meaning and its explicit supersession links determine the active intent. A temporary implementation assumption must not silently become a business rule. Proposed contradictory alternatives are discoverable; contradictory approved requirements are an explicit design blocker for affected scope. Use revision-bound links to tests, observed runtime results and Blueprint changes, not fabricated evidence. No background agent is implicitly allowed to apply a requirement.

Versioned Blueprints remain assignment-specific snapshots/authorized deltas, with persistent requirement identities as references and a known baseline. The v1 schema currently has assignment-local IDs; Package 06 will design a compatible migration or versioned schema change; do not use unknown fields as if supported. The current issue ledger remains live until a verified generated perspective supersedes its role by explicit decision. Backlog and roadmap are query views across approved/proposed/unresolved intent and delivery state, not duplicate requirement text.

Capture reviewed experience with problem/scoped context → proposed approach → implementation/evidence → reviewer feedback → correction/outcome. Classify self-reported vs independently verified experience, protect confidential data and avoid training leakage. Skills are evaluated against observable rubrics and held-out assignments, not completion counts. Use dynamic semantic discovery for current knowledge, retrieval for relevant prior experience, and optional curated fine-tuning for application skill. Training never grants rights or raises the authority of a model's proposal.

## 5. Runtime semantic publication (SE-D06, D07)

### Content inventory starter

`ComponentsPageIC.js` is an immediate pilot: inline values for ten topics currently supply descriptions and responsibility arrays. Map by meaning; the IDs below are existing candidate sources, not a claim of complete coverage.

| Topic | Existing canonical candidate(s) | Migration consideration |
|---|---|---|
| Orchestrator | orchestratorRole, Orchestrator, orchestration | Distinguish normative role, actual implementation and business concept |
| InteractionComponent | interactionRole, InteractionComponent, interaction | Reconcile role responsibilities versus rendered-page summary |
| Workspace | workspaceRole, Workspace, workspace | Distinguish admission/presentation from ownership |
| API | apiRole, API, apiBoundary | Service contract versus class responsibilities |
| AI Agent | aiAgent, capability/exposure concepts | No implied action authority or claim of capabilities not implemented |
| Collection | collectionRole, Collection, collection | Distinguish mechanism from participant role |
| FabElement | visualElementRole, FabElement, fabElement | Actual implementation vs role |
| Widgets | widget and registered widgets | Reusable interaction claims with actual examples |
| Domain Model | domain, registration, authorization, domainAuthorization | Explicit distinction between containment, ownership, read and action rights |
| Kuinu Protocol | kuinuProtocol, normative rules and decisions | Preserve current/target and rule authority distinction |

The page currently imports `componentDetails.js` (generated from structured source comments via `scripts/generate-component-details.mjs`), plus `exampleSources.js` and `playbookSources.js`. Inventory those separately: generated mirrors are not independent authorities, illustrative snippets and actual source are revision-bound evidence. CG-11.1 currently requires structured comments and explicitly distinguishes them from runtime semantics; reconcile rather than simply deleting them. Audit Big Picture, Protocol, landing page, AI & Kuinu, Engineering Approach, KPA and demos after this slice. Static copy for navigation, layout labels, alt text, fictional demo dialogue and genuinely local UI instructions can remain in ICs; authoritative factual/architectural content cannot remain copied into view code.

### Proposed publication contract

A publication perspective is an ordinary registered concept in the owning publication domain; it selects stable concept/class references and permitted field paths in deterministic presentation order (page/topic/section). It must not copy descriptions, bullets or rules. The authoritative content owner names which fields are eligible for which audience, e.g. a typed `publicationEligibility` property with explicit audience and field selectors. Default is not publishable. Use field-level eligible selectors from a finite known schema; no arbitrary paths/evaluation, implicit transitive publication or expansion to all graph properties. Selection and eligibility are different: being referenced by a page does not imply permission. Keep editorial audience distinct from runtime `discovery.read` and capability exposure. Decide exact shape in Package 05 after proof with supported read operations. If a needed authoritative source is not registered or a required item cannot be authorized, fix the semantic registration/approved source or report the precise gap; do not grant additional access automatically.

Example of intent (illustrative, not a currently valid registered declaration):
```json
{
  "page": "components",
  "topic": "orchestrator",
  "sections": [
    {"entity": "orchestratorRole", "fields": ["identity.name", "semantics.description", "properties.responsibilities.value"]},
    {"entity": "Orchestrator", "fields": ["semantics.purpose"]}
  ],
  "audience": "public"
}
```

At baseline `orchestratorRole` has a description but no responsibilities property; the migration must reconcile and authorize this missing content, not invent it or derive it by LLM. Exact selector syntax intentionally remains proposed. The responsible source owns meaning; untrusted HTML/markdown cannot become executable content. Safe textual/typed rendering, validated links, no private graph endpoints/counts or arbitrary properties in the UI DTO. **Critical:** Nadira serves files under public/; browser-side filtering is not confidentiality protection. Private requirements, reviewer data and unpublished sensitive semantics must reside outside publicly served assets behind an authorized boundary. Public audience and runtime caller authorization must both be satisfied; publication grants no further discovery or action.

### Current path and future directed data flow

Existing EntryOrchestrator owns/instantiates ComponentsPageIC. ComponentsPageIC composes SidebarIC and topic DocumentationPageICs and fulfills their values. At baseline, Orchestrator already exposes protected `discoverKnowledge({kind,limit,projection})`, `describeKnowledge({semanticId})` and `resolveKnowledge({entityId,property,context})`; the Explorer uses these capabilities. KnowledgeResolver filters by caller, exposes summaries of selected semantics/typed resolved properties with provenance, and reports unavailable entities. Graph projection is bounded/truncated. Core framework discovery read is global at relevant domains; website-local documentation knowledge currently has explicit allowed domains. This makes cross-domain authority a real pilot consideration.

Recommended minimal first approach, subject to exact source/authorization proof:
```text
registered declarations / domain model
  -> trusted KnowledgeResolver via authenticated Orchestrator
  -> publication selection + eligibility + authorized read + typed DTO
  -> EntryOrchestrator -> ComponentsPageIC (declared input / fulfillment)
  -> DocumentationPageIC (declared presentation values)
```

Choose a dedicated framework-documentation Orchestrator only if domain sovereignty or routing/ownership requires it; no parallel resolver or generic cross-branch access. Maintain current hierarchy if sufficient. A later Blueprint must specify any required exact participant registrations, layer data/intent deltas, lifecycle, refresh and ownership, authority and tests. The existing IC value contract is a useful start but does not itself establish the proposed runtime provider. Resolve by exact identity, using current supported operations; do not retrieve a whole graph to find a handful of page sections. If required field cannot be read safely with existing API, escalate a scoped resolver extension rather than bypassing it. Preserve static layout, examples/playbooks, user navigation and demos. Explicit "unavailable" presentation, no stale hardcoded fallback; current view freshness tied to registered revision and supported refresh (reload sufficient for pilot, not arbitrary live file watching). No inference from hidden or absent nodes. Deterministic content order and HTML escaping are acceptance criteria.

## 6. Work packages and exit gates (SE-D10)

The Blueprint is the canonical list of acceptance criteria. Initial sequence; parallel work only after shared vocabularies/scope are agreed, with branch isolation and integration verification.

| Package | Dependencies | Delivery and gate |
|---|---|---|
| 01 Architecture | None | This revision of Blueprint + evidence/metamodel; confirm proposed decisions. No semantic declaration, runtime or normative edit yet. |
| 02 Consolidate | 01 approval | Inventory normative and hardwired publication content, establish identity/authority/source coverage and discrepancy ledger; targeted migrations with KPA checks; maintainer decides verified authority transition per source. |
| 03 Academy | 01; compatible source reconciliation in 02; reconcile #22 | Register reusable curriculum and role/skills; maintain original full/brief retrieval and exercises; test references, ordering, unresolved cases. |
| 04 Entrance | 03; reconciled context sources | Role/pathway resolution and compact revision refresher, bootstrap hook and fallback; test two roles including Requirements Engineer and Framework Architect. |
| 05 Publication | 01; relevant 02 sources, access design | Components topic vertical slice then full Components page; prove canonical runtime update and negative publication cases before migrating the other pages. May begin pilot during 02 but not claim blanket authority transition. |
| 06 Requirements | 01; relevant 02 sovereignty and relation types | Stable requirements/decisions/criteria, one idea-to-evidence example, Blueprint compatibility and generated backlog; then expand. |
| 07 Application onboarding | 03/04/06, relevant 05 lessons | Select separately authorized reference app (candidate Kindergruppe), framework+application+domain context, distinct culture and CI/CD/visual design; exercise real scope without private source/data in public examples. |
| 08 Experience | 03/04/06; early capture may begin sooner | Reviewed skill assessment, training/retrieval evidence, held-out tasks; no training or measured performance claim until evaluated. |

**Acceptance and handover.** Package 01's evidence is a source review at the baseline, not an executed KPA acceptance. Later declaration/relationship packages must capture full KPA baseline/candidate reports, run the independent KPA/registry tests and compare findings/coverage, inspect source and verify behavior; use exact-revision CI if local execution is unavailable. Existing normative rules remain authoritative and existing implementations are protected. The Package 01 design approval is the next gate. Review SE-D01–D10 in the Blueprint, especially role versus authority, canonical source migration, explicit publication eligibility, current EntryOrchestrator ownership, and framework versus application cultural sovereignty. Resolve outstanding details only at the affected package's scoped architecture gate.

No work on Mali/Kay, production runtime, shared service or private Kindergruppe data has been authorized by this Blueprint.

## Package 02 update

The maintainer approved the Package 01 design direction and bounded Package 02 declaration/source consolidation. Blueprint revision 2 scopes the actual knowledge changes and verification. Proposed future implementation contracts, publication eligibility and access rules, cultural sovereignty and normative authority cutover remain separate approval gates. See [the consolidation inventory](NADIRA-SEMANTIC-CONSOLIDATION.md) for verified source coverage, graph changes, presentation migration inventory and open discrepancies.

## Package 03 update

The maintainer authorized main/PR #23 reconciliation and modular Academy knowledge. Blueprint revision 3 scopes the verified Academy increment; see [modular Academy](NADIRA-ACADEMY-MODULAR.md) for reconciliation, canonical modules, role/skill/pathway definitions, compatibility projection and open integration gates. The separate role entrance, KVA prototype, runtime publication and authority changes remain distinct.
