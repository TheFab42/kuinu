# Kuinu Protocol Analyzer (KPA)

Status: initial operational static-analysis engine, verified locally by the maintainer on 2026-12-12 at revision 9310124. Normative architecture and protocol remain in ARCHITECTURE.md and PROTOCOL.md.

## Boundaries

KPA is development-only, headless and deterministic. It parses source without importing or executing analyzed application modules. Acorn is an isolated development dependency; no application runtime dependency or build step is introduced. ProtocolAnalyzer coordinates ordinary JavaScript engine classes. Runtime validation remains authoritative. Investigate shared pure compatibility rules only after parity tests.

## Implemented pipeline

| Component | Responsibility |
| --- | --- |
| SourceLoader | Repository-confined source loading and caching |
| SourceParser | Acorn AST, comments and source locations |
| DeclarationExtractor | Classes, imports, fields, layer definitions, potential explicit subscription calls and component documentation |
| StaticReferenceResolver | Conservative local private-field and static declaration references |
| DomainModelResolver | Registered class identities, domains and access policies |
| ProtocolGraph | Serializable nodes and distinct architectural relationship types |
| ArchitecturalRelationshipExtractor | Symbolic UI composition and fulfillment |
| PartialObjectResolver | Safe partial object extraction, computed child names and override uncertainty |
| CollectionMemberResolver | Symbolic per-item ownership and scoped fulfillment |
| InheritedContractResolver | Independent inherited contract layers |
| FulfillmentAnalyzer | Required/unknown inputs, modes, types and layer-specific fulfillment |
| DataModelTypeResolver | Declared type inference for awaited local layer data access |
| StructuredValueValidator | Statically known shallow array/object formats |
| IntentAnalyzer | Potential explicit class subscriptions, layer selectors, initial parameter/result compatibility |
| DomainAuthorizationAnalyzer | Instantiation and receiveIntents policies on extracted relationships |
| DiagnosticReport | Compatible, incompatible and indeterminate findings with evidence |

Registered classes, JavaScript source classes and symbolic UI/member sites are separate identities. Inheritance, ownership, composition, fulfillment, subscription and authorization edges are implemented. Presentation and resolution are reserved relationship categories, not comprehensive implemented analysis. Collection member cardinality is dynamic; Collection ownership is distinct from fulfillment provider. Do not infer arbitrary forwarding.

## CLI and development

From repository root:

```sh
npm --prefix tools/kpa install
npm --prefix tools/kpa test
node tools/kpa/analyze.mjs --all
node tools/kpa/analyze.mjs --class kuinu.demo.PizzaSelector --dependencies
node tools/kpa/analyze.mjs --all --format json
node tools/kpa/analyze.mjs --help
```

Optional --root selects the repository root. --all and --class are mutually exclusive; --dependencies requires --class. Exit codes: 0 no incompatible findings in scope; 1 incompatible findings; 2 invocation/analysis error. Indeterminate findings do not cause exit 1. Scoped CLI analysis filters a full report; coverage metrics remain global. Dependency expansion follows extracted UI/member composition, not every architectural dependency. JSON CLI output contains schemaVersion, scope, coverage, diagnostics and contracts; the engine report additionally exposes catalog and graph. No --changed option currently exists. A dependency lockfile should be committed if not already present.

## Verification semantics

Compatible means the specific analyzed check matches under its stated assumptions; it does not certify a component or runtime execution. Incompatible means a demonstrated mismatch under the analyzer's supported rules. Indeterminate means evidence is insufficient. A potential subscription is not proof of runtime establishment. Inferred data model types depend on runtime validation. Missing analysis coverage is not necessarily represented by a diagnostic. Counts are findings, not percentages of protocol completeness.

## Verified baseline (2026-12-12)

Maintainer-confirmed: 30 KPA tests passed, zero failed/skipped, 504.530375 ms. Full analysis: 49 parsed files, 51 JavaScript classes, 48 registered classes, 160 symbolic UI sites, 3 Collection member sites, 166 fulfillment checks, 7 potential class subscription sites, 8 intent checks, 165 authorization checks. Findings: 330 compatible, 0 incompatible, 13 indeterminate (4 UI structures, 4 fulfillment values, 5 subscription arguments). Coverage phase label currently remains "fulfillment" despite additional validators. This is separate from runtime regression results.

## Known limitations and next work

- Dynamic UI branches, method-generated structures, unresolved spreads and nested/derived Collection expansion are incomplete.
- Dynamic values, binding/callback return types, implicit/absent fulfillment edges and complete declaration schema validation are not comprehensively analyzed.
- Intent compatibility is initial, not full Messenger parity; automatic owner subscriptions, instance subscriptions, Collection proxies, endpoint authority, actual payloads and dynamic selectors need further work.
- Domain authorization covers extracted sites and resolved explicit class subscriptions, not arbitrary imperative instantiation or every runtime communication path.
- State-machine mappings, presentation, resolution graphs and backend protocols lack comprehensive validators.
- Import-map handling currently includes the demo kuinu/ mapping; general application import maps need further work.
- Browser/runtime/HTTP/database regression remains independent of KPA.

Next milestones: AI development integration and cold-start experiment; improve negative/parity tests and unresolved coverage; later visual KPA application using Kuinu. The visual application should consume the same engine report, with an Orchestrator coordinating analysis and selection and ICs for component exploration, graph, diagnostics, contracts and source inspection. No visual application is implemented yet.
