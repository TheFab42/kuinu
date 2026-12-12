# Kuinu — Coding Guidelines

Agreed contribution principles for human and AI developers. ARCHITECTURE.md and PROTOCOL.md govern architectural compliance. These guidelines distinguish mandatory rules (MUST), recommended defaults (SHOULD), and private implementation freedom (MAY). Recommendations are not additional protocol requirements.

**Strict at the boundaries. Free within them.**

## CG-01 — Explicitness and abstraction

Architectural boundaries MUST remain explicit. Abstractions MUST NOT conceal ownership, authority, communication, state transitions or application-relevant side effects. Developers MAY use private functions, classes, algorithms and patterns appropriate to their responsibilities. Abstractions SHOULD earn their place through reuse, clarity, testability or another identifiable benefit. Neither compactness nor verbosity is inherently superior. Readability is assessed from the perspective of a competent developer.

## CG-02 — Naming and readability

Public protocol names MUST express semantic purpose and distinguish concepts such as intents, actions, states, attributes and bindings. Private identifiers SHOULD be meaningful and proportionate to scope, lifetime and ambiguity. Conventional abbreviations, mathematical notation and short-lived local names are legitimate. Prefer semantic precision over length.

## CG-03 — Function size and decomposition

Decomposition MUST preserve architectural responsibilities and behavioral boundaries. Extract functions when they represent meaningful operations, reduce cognitive load, enable testing or eliminate meaningful duplication. Keep coherent workflows readable without unnecessary navigation through forwarding helpers. No arbitrary maximum function length, nesting depth or number of private functions is prescribed. Not every helper needs a layer, component or state-machine action.

## CG-04 — Encapsulation and exclusive architectural interfaces

Components MUST expose capabilities through the declarative protocol and protected framework interfaces. Language features MUST NOT create undeclared architectural channels or bypass data authority, ownership, authorization, lifecycle or state machines.

Examples of prohibited shortcuts across component boundaries include querying or mutating another component's DOM, native custom-event buses, global shared application state, direct implementation method calls, shared mutable objects, hidden observer synchronization and behavioral callbacks. Declared data callbacks resolve values; they are not behavioral control channels. Native UI events and scoped DOM operations may serve private rendering and interaction implementation, subject to the declared behavioral boundary.

Private classes, closures, functions, objects, algorithms, libraries, timers and observers MAY be used within the component's responsibility. Global variables are discouraged even internally. Private implementation freedom ends where effects cross responsibility boundaries or violate security or framework guarantees. An IC cannot delegate forbidden API access to a helper to evade the restriction. Poor internal maintainability is a code-review concern, not automatically architectural noncompliance.

## CG-05 — Error handling and fault containment

**Fail locally, recover deliberately, keep the application alive where possible.**

- MUST distinguish execution outcomes from business results. A valid negative business result is not an execution failure; accepted asynchronous dispatch is not completion.
- MUST NOT disguise failure as success or fabricate usable-looking data to keep execution running.
- MUST propagate failure when the affected operation cannot fulfill its declared responsibility. Callers whose subsequent behavior depends on success MUST evaluate the outcome.
- MUST contain failures at the appropriate execution boundary; do not unnecessarily terminate unrelated application behavior.
- MUST respect recovery responsibility and declared constraints; no undeclared retry, rollback or architectural fallback.
- MAY recover locally with a legitimate fallback if the operation still fulfills its contract. For example, a missing decorative pizza image may use a default; failed ingredient reservation must not become a fabricated reservation.
- SHOULD catch exceptions where context, translation, cleanup or recovery adds value, preserving the original cause. Otherwise allow propagation. Logging is diagnostic, not a substitute for failure handling.

Private error-handling mechanisms remain flexible. Orchestrators coordinate business recovery, ICs handle local interaction concerns, APIs handle technical conditions and explicitly configured technical recovery. See REQUIREMENTS.md for pending failure transitions and technical recovery capabilities.

## CG-06 — Formatting and contribution style

All contributors SHOULD respect existing repository formatting and explicit declaration patterns. Use visual breathing room between logical operations, speaking identifiers, consistent indentation, and local, readable UI styles, contracts and state-machine declarations. Keep related configuration together so maintainers can make targeted changes quickly. Avoid extracting configuration into helpers or constants without tangible benefit. Do not optimize for compactness at the expense of human modification. Avoid unrelated reformatting and refactoring. These are contribution conventions, not restrictions on all Kuinu applications.

## CG-07 — Reference implementation patterns

Use IMPLEMENTATION_PATTERNS.md for source-verified examples, not additional mandatory architecture rules. Each pattern should explain use case, responsibilities, structure, declarations, implementation, runtime behavior, anti-patterns, source reference and implementation status. Prefer links to maintained source over large duplicated examples.

Recommended UI construction: framework-managed outer shell; declarative inner shell with parent "this", typically a responsive grid; named sections with responsive layout styles; elements assigned to sections; collections for repeated data-driven elements; targeted refresh instead of unnecessary recreation. Adapt structure to complexity: a simple widget need not use nested grids, and flexbox is legitimate. Avoid ad hoc dynamic element creation unless justified.

Document self-contained IC composition, Orchestrator-driven Workspace workflows, direct subscriptions across collection boundaries, future Layout IC structural accommodation (REQ-002), external module encapsulation and skeleton-first development. Do not present proposed capabilities as implemented.

## CG-08 — Asynchrony and concurrency

Controlled execution, not necessarily sequential execution. MUST preserve application-relevant dependencies and behavioral constraints, handle asynchronous failures, and prevent background work from unintentionally outliving its responsible component. Dispatch order is not completion order. Fire-and-forget is appropriate only where completion is not required by subsequent behavior. Prevent unintended races. Prefer readable async/await for sequential workflows and explicit concurrency for independent operations. Promises, queues, cancellation, workers and parallelism remain legitimate.

## CG-09 — Declarative and imperative implementation

Declare what the framework needs to understand; implement what the component needs to accomplish. MUST use existing declarative mechanisms for architectural capabilities, permissions, subscriptions, behavioral constraints, external data dependencies, UI composition and service configuration. Do not replace them with imperative shortcuts. Prefer declarative UI composition and collections over unnecessary dynamic creation. Additional declarative abstractions SHOULD provide tangible validation, discovery, reuse or configuration benefits. Private imperative, functional, object-oriented and declarative techniques are legitimate.

## CG-10 — Dependencies and external module encapsulation

Kuinu makes dependencies optional, not forbidden. External UI functionality SHOULD be encapsulated in an IC exposing Kuinu contracts, semantics and state-controlled behavior. Other components MUST interact through that protocol, not the external module's private API. This enables incremental adoption and replacement of underlying technology. External services belong behind APIs; computational libraries may remain private dependencies of the appropriate role.

Dependencies MUST preserve architectural boundaries, security, lifecycle and protocol guarantees. Evaluate maintenance, licensing, security, size and replacement cost. Core SHOULD preserve operation without mandatory external packages or build tooling; departures require explicit architectural decisions. Applications MAY use package managers, TypeScript, bundlers, libraries and development tools.

## CG-11 — Comments and documentation

Code explains how; protocol declares what; comments explain why. Application-relevant semantics and constraints MUST be declared, not merely commented. Update affected documentation and remove misleading comments when changing behavior. Explain rationale, assumptions and non-obvious constraints; structural section comments are useful for navigation. Working comments and pseudocode are legitimate development scaffolding; review them before delivery and remove redundant residuals, conversational history and obsolete temporary notes. Existing comments are not automatically a style benchmark.

### CG-11.1 — Extractable framework component documentation

Every maintained framework component (including backend components and widgets) MUST have a structured source comment identified by `@kuinuComponent`. This is developer documentation, not runtime semantics or a new protocol declaration. Keep it synchronized with implementation changes.

Use the following tags in this order, exactly once per block:

- `@kuinuComponent`: marker without a value.
- `@name`: component name on the same line.
- `@file`: repository-relative source path on the same line.
- `@purpose`: concise prose describing why the component exists.
- `@responsibilities`: list of implemented responsibilities.
- `@interfaces`: list naming counterpart components or external interfaces and the relationship.
- `@architecturalContext`: prose describing boundaries, authority and relevant implementation limitations.
- `@internalStructure`: list of major internal mechanisms.

Use a JSDoc-style block (`/** ... */`) in JavaScript and PHP. Start each content line with an asterisk; use a hyphen and space for each list entry. Prose may span multiple lines. Place the block near the beginning of a single-component file, or immediately before each component declaration in a multi-component file. In PHP, keep the opening PHP tag first. Multiple blocks per file are supported; component names and paths must identify their actual declarations.

Document implemented behavior, not aspirational guarantees. Explicitly distinguish placeholders, limitations and unverified integration behavior. Do not add executable metadata merely to support documentation extraction. Preserve runtime semantics when editing comments.

The source comments are the canonical component catalog input. A development-only extractor may generate a deterministic JSON catalog for the documentation site; generated output must not become a second manually maintained source of truth or a runtime dependency. Validate required sections, duplicate component names and source paths during extraction. Keep secrets and environment-specific credentials out of documentation.

## CG-12 — Testing and testability

Tests MUST NOT require production architectural bypasses or unnecessary exposure of private implementation. Prefer observable contract, state-machine, authorization, subscription, integration, presentation and lifecycle behavior, including negative cases. Test complex private algorithms separately where useful. Add regression tests for defects; Core changes affecting protocol execution, authorization, lifecycle and state machines warrant especially strong regression evidence. Test frameworks, mocking, coverage targets and methodologies remain flexible. Test guarantees rather than incidental helper calls.

## CG-13 — Contract-first verification

AI contributors MUST verify statically detectable consistency before delivery; human contributors SHOULD do the same. Inspect actual declarations and runtime-supported syntax, not assumed examples. Check:

- Registration: class, domain, path and identity.
- Instantiation: required parameters and input fulfillment.
- Data contracts: names, types, value/binding/callback categories, enums and fulfillment.
- Intents: sender/recipient declarations, parameters, results and source/target layers.
- Subscriptions: direction, scope, authorization and compatibility.
- Mapping: referenced actions and sender selectors.
- State machines: states, actions, transitions, guards and intended reachability.
- Presentation: Workspace, slots and supported policies.
- UI composition: element IDs, parent references and layout references.
- Consumers: execution outcome handling and dependent result use.

Declarations make many inconsistencies detectable before runtime, but do not guarantee flawless code. Dynamic values, algorithms, concurrency and integration still need testing. Use KPA for supported static checks: AI contributors MUST follow the baseline, skeleton and final verification workflow in AI_DEVELOPMENT.md for architectural changes; human contributors SHOULD do likewise. KPA findings apply only to analyzed relationships. Unresolved findings require appropriate source inspection or tests; unavailable tooling must be reported. See KPA_ARCHITECTURE.md for scope and limitations.

## CG-14 — Architecture-first, skeleton-first development

For substantial multi-component work, follow DEVELOPMENT_METHODOLOGY.md: requirements engineering, architectural design, executable architecture, functional completion and visual refinement. Prefer implementation maturity stages over arbitrary file-by-file decomposition:

1. Establish agreed requirements, shared/specific elements, reuse, layout and acceptance criteria; agree on a compact architectural visualization of component inventory, composition, ownership, responsibilities, main contracts/intents, states and presentation relationships.
2. Build the entire coherent protocol skeleton in one agreed delivery step: register components, instantiate them, declare contracts, subscriptions, mappings, state machines and presentation relationships.
3. Validate the main flow using identifiable visual placeholders, test controls, state indicators and intent responses. Placeholder behavior must be clearly identified and must not disguise production failure.
4. Complete all agreed flows, states, actions, contracts, intents, business logic and failure paths against the agreed architecture.
5. Refine visualization, responsiveness, edge cases, recovery and regression tests.

Run KPA after establishing the protocol skeleton and before implementing private functionality, where tooling is available. Resolve introduced incompatibilities and explicitly assess relevant indeterminate findings.

The skeleton is the actual application architecture, not disposable scaffolding. Components can subsequently be implemented independently against agreed contracts. For AI contributors, once architecture and scope are agreed, execute the coherent package rather than repeatedly requesting approval for individual files. Pause for genuine blockers, new architectural decisions or ambiguity. Report actual changes and verification; distinguish static review from runtime tests. AGENTS.md should reference this workflow.

## CG-15 — Performance and optimization

Optimize implementation, not away the architecture. Optimizations MUST preserve contracts, authority, authorization, lifecycle and behavioral guarantees. Caching MUST NOT silently change declared information meaning or freshness; application-relevant caches need identifiable validity and invalidation strategies. Prefer measurement, structural efficiency, selective refresh, reuse, on-demand resolution and independent concurrency over speculative micro-optimization. Private algorithms, data structures, memoization and performance tools remain flexible. Improve framework bottlenecks rather than bypassing the framework.

## CG-16 — Refactoring and compatibility

Private implementation is replaceable; architectural commitments are deliberate. Refactoring MUST preserve declared guarantees unless changes are explicitly agreed. Protocol changes require dependency analysis and migration of affected fulfillers, consumers, subscriptions, mappings, domain declarations, tests and documentation. Breaking changes MUST be intentional and documented with rationale, affected consumers, migration and appropriate versioning; backward compatibility is not absolute, especially during alpha development.

Keep changes coherent, reviewable and scoped. Do not introduce unrelated renaming, reformatting, abstractions, dependency upgrades or replacement of working patterns. Record unrelated findings separately. Private restructuring remains free within agreed scope.

## Application of these guidelines

Architectural compliance is mandatory; recommended contribution conventions support maintainability without imposing one author's private programming habits. For unresolved architectural questions consult ARCHITECTURE.md, PROTOCOL.md and REQUIREMENTS.md. RUNTIME.md describes inspected implementation, not normative guarantees. IMPLEMENTATION_PATTERNS.md provides reference patterns; AGENTS.md operationalizes the contributor workflow.
