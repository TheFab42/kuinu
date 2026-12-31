# Nadira Semantic Engineering — Package 03: Modular Academy

Issue [#24](https://github.com/TheFab42/kuinu/issues/24), draft PR #25. Maintainer authorized reconciliation and modular Academy knowledge on 2026-12-31. The role entrance (Package 04), semantic website publication (05), persistent requirements management (06), application onboarding (07) and real experience/qualification (08) remain separate increments.

## Reconciliation and preserved source authority

Integrate the exact current main `b42b7c39e8f4b8039141a805e603d8c2b22ab819`, previously verified Semantic Engineering `d933747c36d2c3b9b70891401738a473c029f026`, and applied curriculum PR #23 `610dd9711e3c50979043a0cd2b47ce8013fa9973` in the dedicated draft branch, not main. Reconciled integration tree `cfe24854ef809094ef97179aca3c754bb3216698`, integration commit `19476ca1733438a9847283eb7667f42525f1dd2b`. The overlapping learning path, learning registrations and tests required explicit reconciliation.

- Preserve all eight main foundation module payloads and the full five-perspective lesson, including updated protocol callback reasoning, structural collection exposure, repeatable environments/permission reviews and visual design tokens/patterns/specimens.
- Preserve the six main advanced exercises, register them individually with main's precise updated source references, and preserve the seven PR #23-only applied/capstone case concepts unchanged. The resulting index contains **13** advanced cases. The original five exercises and the later collection case have one registered exercise source each; the nested composition case contains main's newer callback diagnosis.
- PR #23 is integrated into the draft ancestry, not separately merged, closed or released. The separate `feature/visual-contract-engineering` (`5b5fc8b`), `feature/kva-prototype` (`34a2baf`) and `feature/semantic-visual-engineering` (`cc6f0b0`) branches are not imported here. They contain additional pending visual/KVA work, including cumulative component-level reconciliation. Their lesson updates must be reconciled against the new canonical visual module when separately authorized; do not restore an embedded parallel module or claim the KVA prototype is part of this release.
- The unnumbered-source/publication discrepancies C02–C13 in the Package 02 ledger remain subject to source-specific verification and authority approval. No normative document is replaced by a curriculum, derived view or source exercise.

## Knowledge model

Register the Academy concepts within the existing global-readable `kuinu.development.learning` domain (no access policy mutation). Concept identity, schema, relation vocabulary and existing sovereignty are reused. In particular the website/demo character and pizza concepts remain in their actual existing application domains. The new application-owned `kuinu.characters.culture:academyFraternityContext` references existing cultural identities and the framework fraternity module; the framework module has no hard dependency on demo-specific context. This avoids rejecting framework roles when an external application does not register the demo's characters. Existing domain read/structure rules remain unchanged; optional application-specific context is discoverable only when registered and authorized.

| Concept kind | New count | Meaning |
|---|---:|---|
| `learningModule` | 14 | Eight extracted foundation lessons plus architecture, standards, requirements, tools, fraternity and application-context lessons. Canonical objective, lesson/exercise and knowledge references; explicit module prerequisites use the existing `requires` relation. |
| `learningSkill` | 8 | Observable learning outcome tied to prerequisite modules and relevant advanced-case references; criterion is educational, not a grade or authorization. |
| `learningPath` | 5 | Ordered, qualified module and case references for a role. Order is a declared list; prerequisite edges are distinct from mere semantic association. |
| `engineeringRole` | 5 | Role expectation, required pathway and linked skills, plus reference to existing execution authorization and knowledge maintenance. |
| `academy` / `learningGuidance` | 2 | Navigation index and competency/experience distinction. No alternative domain hierarchy or self-certified seniority. |
| `learningContext` | 1 | Application-owned fraternity context; links to existing culture and the framework module, with no change to discovery authorization. |

Each of the five pathways is ordered so that every required module and every dependency of its role's skills appears before dependent work. All roles have fraternity orientation, but cultural context is not normative authority. Role learning is distinct from actual scope, access policy, action authorization and independently assessed competence.

### Role and pathway

| Role (KPA Describe name) | Exact pathway identity | Focus |
|---|---|---|
| Kuinu Framework Architect | `academyPathFrameworkArchitect` | Architecture, standards, interpretation and KPA investigation |
| Kuinu Framework Engineer | `academyPathFrameworkEngineer` | Authorized framework evolution, architecture, verification and implementation |
| Kuinu Application Designer | `academyPathApplicationDesigner` | Application architecture, business intent, domain context and visual design |
| Kuinu Implementation Engineer | `academyPathImplementationEngineer` | Blueprint fulfillment, engineering standards, application/visual context, diagnosis and verification |
| Kuinu Requirements Engineer | `academyPathRequirementsEngineer` | Elicit intent, clarify alternatives, rationale and acceptance; produce a scoped Blueprint |

These are provisional curricular selections for the pilot, not prescribed staffing levels, demonstrated expertise, changed runtime roles, or elevated permission. The application-context module supplies navigation and a question procedure, not invented application-specific knowledge. The real local training/evidence journey remains a later increment.

## Retrieval today

From the repository root, using the current installed KPA:

```sh
node tools/kpa/analyze.mjs --describe kuinuAcademy --brief
node tools/kpa/analyze.mjs --describe "Kuinu Requirements Engineer" --brief
node tools/kpa/analyze.mjs --describe academyPathRequirementsEngineer --brief
node tools/kpa/analyze.mjs --describe academyModuleRequirementsEngineering
node tools/kpa/analyze.mjs --discover "requirements engineering" --kind learningSkill
node tools/kpa/analyze.mjs --describe aiArchitectureLearningPath --brief
```

The existing `aiArchitectureLearningPath` declaration stores ordered qualified `moduleReferences` and `caseReferences`, plus the original perspective lesson. Module objectives, misconceptions, exercises and concept links live only in their registered source; cases store their question and full exercise once. The KPA KnowledgeCatalog derives the legacy full/brief `modules` and `advancedCases` views from exact references, preserving their original shape, local IDs and order. The raw registered concept is reference-only. Editing a module's canonical objective appears in full and brief queries without editing the path. Missing, ambiguous, wrong-kind, duplicate, malformed and out-of-order/cyclic foundation references fail closed with `learningPathIssues`; old embedded-path revisions remain retrievable. This is a static KPA knowledge view, not a runtime/publication or authorization change. New role pathways expose references directly; a bounded, revision-aware, role/application/domain entrance/provenance resolver is **not implemented yet**.

## Verification

Baseline main: 1,843 compatible, zero incompatible, 15 indeterminate. Integrated candidate before modular extraction: 2,006 compatible / 0 incompatible / 15 indeterminate; 1,858 unchanged and 163 added compatible findings; KPA tests 84/84. The modular candidate: 2,271 compatible / 0 incompatible / 15 indeterminate, 1,949 unchanged, 337 added, 72 removed, zero changed/ambiguous/new incompatible. The 72 removed findings are old direct `aiArchitectureLearningPath.refersTo` edges replaced by canonical module/case navigation. They are not corrected violations or suppressed diagnostics; actual normative knowledge and exercise payloads were preserved. Numbered semantic coverage remains 126/126 and registered concepts count is 472; no duplicate qualified or ambiguous short identities.

Explicit comparison of sources proved equality of all eight main foundation payloads, the full perspective lesson, six main exercise payloads/knowledge edges, and the seven PR #23-only case declarations. Tests cover individual discovery, path order and prerequisite closure, skill links, source files, legacy view derivation and canonical edit propagation, negative reference cases, and a runtime registry fixture demonstrating a discoverable engineering role does not authorize private reads or instantiation. A role path order is not proof that an AI has passed the course or applied knowledge. KPA tests 87/87 and top-level JS tests 163/163 (including the new registry authority-negative fixture); Blueprint validator valid. Exact-revision readback and full analysis are recorded in the issue and PR. No UI, real-model, backend or production deployment test is claimed.

## Next increment

Package 04: deterministic role entrance over authorized, exact revision-specific context, with a compact Framework Architect refresher and Requirements Engineer discovery path. Define API/CLI shape and missing/denied/stale scope behavior, then test against the new concepts. Instantiate a local Faubineer only after a scoped agent harness and explicit permissions; no model fine-tuning or performance claim yet. The Orchestrator semantic-publication pilot is a separate change requiring authorization and source reconciliation. Preserve future KVA branch integration as described above.

## Package 04a — mandatory semantic refresher mapping

Maintainer requested a refresher for every assignment, even for graduated skills, and semantic role-to-current-knowledge connections after the repository-only cold-start experiment. This increment adds static semantic role requirements, not the full Academy Entrance, runtime authorization or graduation/evidence mechanism.

- `academyRefresherPolicy` defines recurring knowledge acquisition and the deterministic traversal. The five roles retain their ordered learning pathways and required skills. Every pathway module and its referenced knowledge, plus direct role knowledge, is required at each assignment.
- A new first-class relationship type `requiresRefresher` connects roles to reusable registered refresher scopes. The scopes describe domain selectors (registered concepts or component declarations, including descendants); no source-file list or duplicated rule text is maintained. New registrations in those domains enter the next revision's selection.
- KPA Describe (full and brief) derives a mandatory knowledge manifest with source evidence and inclusion reasons from the current catalog. A missing/ambiguous reference or selected domain/declaration that cannot resolve is explicitly unresolved. The agent must retrieve the referenced declarations. Role Describe remains static and does not alter runtime discovery/access.
- All roles refresh architecture rules, engineering principles and their existing role-specific module knowledge. Framework Architect/Engineer, Application Designer and Implementation Engineer also refresh complete architecture/relationship/behavior domains and registered widget declarations; Framework Architect/Engineer additionally refresh the complete registered protocol decisions/rules and supplemental rules. This is a provisional curricular allocation, not a permanent staffing or authority model. Application-specific context is acquired from the assigned application, not invented or indiscriminately imported from the demo.
- AGENTS.md establishes the same mandatory selection rule for IDE and repository-only agents. The latter can inspect the role and scopes and expand the same registry selectors directly. No reliance on KPA availability or conversation memory.
- Independent tests cover all five roles, architecture rule 047, the widget subtree, existing module knowledge, full/brief parity, future rule inclusion and unresolved/empty scope behavior. No proficiency or reading proof is claimed.

The exact-revision role manifest is an input to future Package 04b readiness/entrance (multi-role evidence, explicit target application/domain, denied/stale handling, validation and assessments), not that mechanism itself. No runtime, access, normative authority, user-specific records, visual/KVA branch integration, deployment or merge changes.
