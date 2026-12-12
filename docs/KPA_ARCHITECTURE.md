# Kuinu Protocol Analyzer (KPA)

Status: foundation only. KPA is a development-time static analyzer, not a runtime service. The normative sources are ARCHITECTURE.md and PROTOCOL.md; actual runtime behavior is checked against source and tests.

## Boundaries
The headless engine never imports or executes analyzed application modules. Acorn is an isolated development dependency. CLI and future Kuinu visual application consume the same serializable report. Runtime remains unchanged. Investigate shared pure compatibility rules only after parity tests.

## Pipeline
SourceLoader -> SourceParser -> DeclarationExtractor -> DomainModelResolver -> ProtocolGraph -> FulfillmentAnalyzer / IntentAnalyzer / StructureAnalyzer -> DiagnosticReport. ProtocolAnalyzer coordinates. Only parser, graph and diagnostic foundations exist in this milestone.

Graph nodes identify registered classes, layers and symbolic instance sites separately. Edges distinguish inheritance, ownership, composition, fulfillment, subscription, authorization, presentation and resolution. Preserve source evidence and unknowns; never equate class identity with instance identity. Dynamic collections represent symbolic member sites. Do not infer arbitrary intent forwarding.

## Verification
Each check reports compatible, incompatible or indeterminate. Unresolved expressions are not missing values. A compatible finding applies only to its explicit check and scope. No findings is not proof of compatibility. Future CLI must report coverage, errors and unknowns separately and support machine-readable output. Runtime remains authoritative for dynamic behavior.

## Milestones
1. Parser, graph and diagnostics foundations with isolated tests.
2. Extract static declarations, layer definitions, imports and component descriptions without execution.
3. Resolve domain models and symbolic relationships.
4. Implement source-grounded compatibility rules and nested collection fixtures.
5. CLI and AI development integration.
6. Cold-start application test; later visual KPA application using Kuinu.

## Development
From tools/kpa run npm install and npm test. No runtime dependency or build step is introduced. A lockfile should be committed after dependency installation. CLI is not yet implemented.
