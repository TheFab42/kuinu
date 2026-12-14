# Kuinu Architecture

**Nadira target redesign:** See [PROTOCOOOL.md](PROTOCOOOL.md) for approved AD-01–AD-13 and illustrative target declarations. This does not supersede current runtime guarantees until explicit migration and verification.

## 1. Purpose and scope

Kuinu is a technology-independent application architecture for explicit, declarative, deterministic and transparent application construction. It enables developers to accelerate development while retaining control of application semantics. Applications may adopt its capabilities selectively.

This document defines architectural requirements, not a claim that every current implementation conforms. MUST denotes a mandatory architectural rule; SHOULD denotes a recommendation that may be departed from with documented rationale; MAY denotes a permitted choice. Future capabilities are tracked in REQUIREMENTS.md. Protocol syntax and runtime mechanics belong in PROTOCOL.md and RUNTIME.md.

## 2. Fundamental principles

## Structural versus semantic discovery (REQ-001)

Structural discovery and semantic discovery are independent grants. Structural discovery MAY expose only a caller-authorized read-only representation of registered component existence, instance identity/name, class/type, domain and explicit ownership, with both endpoints authorized before publishing a relationship. It MUST NOT expose raw component instances, contracts, semantics, capabilities, state or execution handles; it MUST NOT authorize semantic inspection, subscription or action execution. Structural permission policy is resolved from an explicit component override first, then the nearest enclosing domain declaration, and denied when no applicable policy exists. Existing domain-scope authorization principles govern the effective policy. Semantic discovery remains independently authorized. Ownership MUST NOT be inferred from domain containment, structural presentation or communication relationships. Consumers MUST be informed of incomplete/bounded discovery rather than silently treating a limited projection as the entire tree.

Declared ownership MUST be explicit at class-definition level and distinguishable from actual ownership of runtime instances. The statically accessible, registered component declarations are authoritative for intended class composition, including children that are not instantiated. A declared class MAY appear under multiple owners and recursive class composition MAY be expressed; visualization MUST terminate recursive paths and disclose bounded expansion. Neither declared nor runtime ownership MAY be inferred from domain membership, presentation, communication, subscriptions or recorded runtime behavior. Both endpoints require independent structural authorization before a declared relationship is disclosed.


- ARCH-001 — Explicitness: responsibilities, dependencies, contracts and communication MUST be declared. The framework MUST NOT introduce hidden behavior or authority.
- ARCH-002 — Determinism: given identical relevant state, inputs, configuration and event ordering, framework execution MUST behave consistently. External systems, people and probabilistic intelligence may produce unpredictable inputs. Developers MAY deliberately introduce non-deterministic application behavior; the framework MUST process it through declared mechanisms.
- ARCH-003 — Separation: application coordination, interaction, presentation and external capability access MUST retain distinct responsibilities.
- ARCH-004 — Encapsulation: components MUST expose explicit contracts and retain control over their internal implementation.
- ARCH-005 — Authority: composition, reuse and discovery MUST NOT implicitly grant additional authority.
- ARCH-006 — Communication: authorization and subscription MUST remain distinct.
- ARCH-007 — Identity: component identity MUST be independent of representation and placement.
- ARCH-008 — Styling: structural parents control placement and outer-shell styling; components control their internal representation. Styling precedence MUST be explicit.
- ARCH-009 — Ownership: authoritative data, behavior and lifecycle responsibilities MUST have identifiable owners.
- ARCH-010 — Developer sovereignty: the framework provides mechanisms and enforces boundaries; developers define application semantics.
- ARCH-011 — Modality independence: application capabilities and authority MUST NOT depend on the interaction modality.
- ARCH-012 — Evolution: new abstractions SHOULD emerge from demonstrated needs rather than speculative generalization.

### Domain membership and authorized access projections (REQ-001)

The registered Domain Model MUST be the sole authority for domain containment, component-to-domain membership, and permitted domain access. Ownership and domain membership are independent: neither domain containment nor ownership implies permission, subscription, or runtime communication. Read-only Domain Model discovery MUST use an authenticated caller context and the existing registry access evaluator, with independently authorized endpoints and no raw instances, privileged metadata or operational capabilities exposed. `instantiate` and `receiveIntents` are distinct directional access operations and MUST NOT be conflated; permission is not proof of a compatible subscription or observed execution. Incomplete/bounded discovery MUST be explicit; unauthorized endpoints MUST be removed before computing visible edges and counts.

## 3. Architectural taxonomy

The four fundamental current application roles are Orchestrator, InteractionComponent (IC), Workspace and API. Kuinu provides runtime and application lifecycle infrastructure. Collection is a composition mechanism; Widget is a reusable IC specialization; FabElement is a rendering primitive of the current implementation. Gate, Messenger and ModuleRegistry are runtime infrastructure. The Kuinu Protocol and Domain Model are cross-cutting specifications, not application roles.

Agentic interaction is a modality, not a fifth fundamental role. The future generalized Interface may subsume Workspace's broader responsibility; this is an architectural direction, not an implemented replacement.

### ARCH-013 — Orchestrator

An Orchestrator owns application-level behavior, business decisions, coordination, external capability access through APIs, and application-driven dynamic composition and presentation. It fulfills contracts of components it owns as required. It MUST NOT micromanage the internal interaction behavior or representation of an IC. It is headless in architectural responsibility.

### ARCH-014 — InteractionComponent

An IC owns a compact, coherent unit of interaction. It MAY implement local workflows, validation, calculations, derived data and declarative composition. The authority of a result, rather than the complexity of its calculation, determines whether it belongs in an IC.

ICs MUST NOT assume application-level business authority, directly access APIs, or become independent frontend applications. Their composition SHOULD be declarative and bounded; arbitrary creation of elements at runtime without an interaction need SHOULD be avoided. Dynamic composition driven by application context, external data sourcing or business decisions belongs to an Orchestrator.

### ARCH-015 — Workspace

A Workspace accommodates presentation requests according to declared targets and policies. An Orchestrator determines what should be presented and why; the Workspace determines how and where it is accommodated within its supported modality. An IC defines its internal interaction behavior and representation. Workspaces MUST NOT own application business decisions.

### ARCH-016 — API

An API provides declared access to external capabilities and encapsulates service-specific invocation and response transformation. Orchestrators coordinate application use of these capabilities. API implementations MUST NOT bypass architectural authorization boundaries.

## 4. Identity, ownership and lifecycle

- ARCH-017 — Every application component instance has exactly one authoritative owner established at instantiation, immutable throughout its lifetime. The runtime root is the lifecycle anchor, not an owned application instance.
- ARCH-018 — Owners are responsible for the lifecycle of their instances. Structural parentage, presentation and communication are independent relationships and MAY change without ownership transfer.

Framework instance lifecycle is independent of application behavioral state machines. Destruction is an owner-authorized, permanent framework lifecycle operation, recursively covering owned instances. Application state machines MUST NOT be required to declare destruction states or transitions. Hide and withdrawal affect presentation only; dematerialization releases representation without terminating identity and is distinct from destruction. Reusable dematerialization is deferred. Destruction must prevent new application work and coordinate resource cleanup before terminal completion.

Destruction admission and completion MUST be distinct. An authorized request closes admission for the target and its ownership subtree immediately and acknowledges acceptance without awaiting cleanup. Previously admitted execution may settle cooperatively; new application work and communication involving the closing subtree MUST be rejected. Resource cleanup follows execution settlement. Acceptance MUST NOT imply successful completion; terminal success or failure is reported separately. Application execution MUST NOT await destruction completion when its own settlement is a prerequisite for that completion.
Structural preparation MUST preserve surviving instances independently of ownership. Within a destruction operation, admitted subtree execution must settle and structural dependencies must be prepared before physical resource release. Resource release proceeds descendants before owners. Lifecycle-closing instances are ineligible for presentation admission. These requirements do not imply forced cancellation or transactional rollback.

- ARCH-019 — Ownership does not imply exclusive communication rights. Authorized subscriptions, including class-based subscriptions, allow communication independently of ownership. Ownership transfer is not required to establish communication.
- ARCH-020 — Structural accommodation MUST NOT confer ownership or additional communication authority. Direct communication across composition boundaries uses authorized instance-specific or class-based subscriptions; no separate proxy abstraction is required.

## 5. Domains, contracts and communication

- ARCH-021 — The Domain Model defines permitted architectural relationships and communication. Reuse across domains MUST NOT implicitly extend authority.
- ARCH-022 — Subscriptions establish intended communication relationships. Permission alone does not establish a subscription. Communication MUST satisfy applicable authorization and contract compatibility checks.
- ARCH-023 — The Kuinu Protocol defines the common language of component semantics, contracts and behavior. Consumers MUST rely on exposed contracts rather than private implementation details.
- ARCH-024 — Values provide information; bindings provide access to information maintained by a fulfiller; callbacks expose explicit callable capabilities. Intents communicate declared requests, events or outcomes. None grants authority beyond its declared scope.
- ARCH-025 — Behavioral requests MUST pass through declared communication and execution boundaries. Outcomes and failures MUST be explicit; implementation exceptions and expected rejection are distinct concepts. Exact response semantics belong in the protocol specification.

## 6. State and behavior

- ARCH-026 — All externally triggered behavioral actions of Orchestrators and ICs MUST be routed through their declared state machines. The state machine is the authoritative behavioral execution boundary.
- ARCH-027 — State machines define permitted actions, behavioral states and transitions. A single state MAY suffice when behavior does not require state-dependent differentiation.
- ARCH-028 — Data attributes represent information; behavioral states govern permitted behavior. Developers SHOULD avoid encoding ordinary data combinations as behavioral states and MUST NOT duplicate behavioral authority in parallel data flags.
- ARCH-029 — External participants MAY request actions but MUST NOT directly manipulate another component's behavioral state. Private implementation functions MAY support actions but MUST NOT provide an alternative external behavioral interface. Disabled UI controls are conveniences, not authoritative enforcement.

## 7. Data ownership and resolution

- ARCH-030 — Every authoritative attribute MUST have an identifiable owner. Consumption does not transfer ownership or mutation authority.
- ARCH-031 — Bindings MUST be read-only from the consumer's perspective, regardless of language-level mutability. Changes to externally owned data require explicitly exposed capabilities, such as intents or callbacks, subject to behavioral boundaries.
- ARCH-032 — Components MAY maintain independently owned local copies, editable drafts and derived information within their responsibility.
- ARCH-033 — Resolution MUST be explicit and deterministic. The framework MUST NOT introduce hidden dependencies, mutation channels or implicit two-way synchronization between independently owned attributes.

## 8. Composition and presentation

- ARCH-034 — Declarative IC composition is appropriate for coherent interaction groups, such as a selector, chart and summary. A dedicated Orchestrator is not required merely because several widgets interact.
- ARCH-035 — Application workflows with dynamically presented steps belong to Orchestrators coordinating ICs through Workspace presentation mechanisms.
- ARCH-036 — Structural arrangement and application orchestration are independent. An Orchestrator MAY coordinate ICs sharing a structural parent without delegating application authority to that parent.
- ARCH-037 — Presentation MUST NOT alter component identity or ownership. Direct authorized component communication does not require a Workspace or future Interface.

A lightweight Layout IC providing structural accommodation is a proposed extension, not a current implementation guarantee. It would accommodate Orchestrator-owned ICs without duplicating Workspace presentation policies.

## 9. Context and semantic knowledge

- ARCH-038 — Components explicitly declare semantics. Semantic knowledge SHOULD be maintained at its source rather than duplicated in separate descriptions.
- ARCH-039 — Contextual settings may accumulate through explicitly defined composition and presentation hierarchies. Resolution MUST be transparent and deterministic. Settings MUST NOT become an implicit channel for business data, behavioral dependencies or authority.
- ARCH-040 — Semantic discovery MUST NOT implicitly grant data access, communication rights, mutation authority or action execution rights.

The agreed future direction is a runtime semantic graph of actual instances, preserving ownership and presentation/composition as distinct relationships. It may combine class and instance semantics with explicitly exposed data, state and capabilities. Explicitly nested Workspaces already contribute inherited user settings through the current settings-context resolver; semantic-graph resolution, exposure policy and query mechanisms remain design work under REQ-001.

## 10. Interaction modalities and participants

- ARCH-041 — Presentation is not inherently visual. Visual, conversational and agentic interaction are modalities of the same application architecture.
- ARCH-042 — Human and agentic participants are architecturally equivalent with respect to authority and behavioral boundaries. They MAY reason, formulate objectives and request actions independently.
- ARCH-043 — Contracts, authorization and permitted behavior MUST be enforced regardless of request origin. Safeguards are a safety net against unintended or impermissible operations, not a judgment about participant competence or trustworthiness.
- ARCH-044 — Agentic intelligence operates outside deterministic framework execution. Its requests MUST remain subject to that execution boundary. The agent reasons; an agentic interface exposes capabilities and translates interaction.

The current Workspace is a visual realization of a broader Interface responsibility. A generalized modality-independent Interface with visual render-space, conversational and agentic modes is an agreed direction for investigation. No particular future class structure or migration is prescribed.

## 11. Technology independence and backend boundary

- ARCH-045 — Architecture is defined by responsibilities, contracts, semantics and behavior, not implementation language or rendering technology. Alternative implementations MUST preserve architectural guarantees.
- ARCH-046 — The Kuinu backend is an optional reference implementation. Applications MAY operate locally without a backend, use existing services or implement alternative backends. The API is the architectural abstraction for external capability access.
- ARCH-047 — Authentication workflow belongs to application orchestration; credential interaction belongs to ICs; service invocation belongs to APIs. Backend session validation, persistence and server-side authorization remain backend responsibilities. Client-side enforcement MUST NOT substitute for server-side security.
- ARCH-048 — The current native JavaScript runtime, DOM/FabElement rendering and PHP backend are concrete implementations, not architectural requirements. Alternative IC technologies are a future direction, not a current compatibility guarantee.

## 12. Extensibility and evolution

New mechanisms MUST preserve the preceding architectural boundaries. Framework abstractions SHOULD follow demonstrated application needs: build with Kuinu, identify reusable mechanisms for Kuinu, then incorporate proven mechanisms into Kuinu. Selective adoption SHOULD remain possible.

Architectural changes SHOULD be recorded with rationale in DECISIONS.md. Future capabilities belong in REQUIREMENTS.md; implementation status belongs in CURRENT_STATE.md. Where implementation and architecture diverge, document the discrepancy rather than silently redefining the architecture.

## Baseline status

This baseline consolidates the ten architecture alignment decisions agreed on 2026-12-11. It is normative guidance, not a completed runtime conformance audit. Detailed protocol and runtime specifications remain to be consolidated.

## Explicit appearance

Stylesets are mutually exclusive complete declarations, not cumulative overrides. Parent and child styling authorities are separated by outer and inner shells. Framework-managed declared appearance must be independent of rendering history given identical resolved conditions and values.
