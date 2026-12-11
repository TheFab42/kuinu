# Kuinu — Requirements

This living backlog records future capabilities separately from current implementation and normative architecture. Requirements are not claims of implemented functionality.

## REQ-001 — Runtime Semantic Graph and Context Resolution

- Status: Agreed architectural direction; design pending
- Priority: Next major enhancement after the current Nadira release candidate
- Dependencies: Existing Kuinu Protocol semantics, instance lifecycle, composition, ownership, subscriptions and authorization

### Objective

Provide a runtime semantic graph of the actual application instances, enabling human and agentic interaction to discover contextual knowledge without maintaining a separate, duplicated knowledge base.

### Requirements

- User settings accumulate through nested Workspace compositions; each Workspace may contribute settings, and an IC can resolve its complete effective context.
- Components explicitly declare their own semantics. Semantic resolution must support instance-specific meaning in addition to class-level declarations.
- Semantic discovery must represent actual runtime instances and their relationships, not merely static class definitions.
- Preserve ownership and presentation/composition relationships as distinct graph edges; do not conflate structural parentage with lifecycle responsibility.
- Allow explicitly exposed runtime data, behavioral state, available actions and capabilities to enrich the graph without duplicating information already maintained by the framework.
- Keep settings resolution deterministic and transparent.
- Semantic discovery must not implicitly grant data access, communication rights, mutation authority or action execution rights.
- Remain modality-independent and compatible with the prospective generalized Interface abstraction.

### Proposed acceptance criteria

- A nested Workspace example demonstrates effective settings accumulated from its ancestors.
- A semantic query can distinguish multiple instances of the same class and preserve their ownership and presentation relationships.
- Creating, removing or moving an instance is reflected in subsequent graph resolution.
- An authorized agent can discover relevant context and exposed capabilities of the current application composition.
- Unauthorized semantic information and capabilities are not exposed; action requests still use existing protocol and state-machine boundaries.
- The Pizza Factory or Pizza Agent demo demonstrates contextual discovery without a separately maintained knowledge description.

### Open design questions

- Settings merge and conflict precedence, including removal and overrides.
- Graph traversal scope, edge types, identity, cycle handling and authorization granularity.
- Class versus instance semantic declaration and resolution syntax.
- Exposure of runtime attributes and currently permitted actions.
- Query interface, snapshots, caching and invalidation.
- Relationship to the future generalized Interface and migration of Workspace.

No runtime implementation is prescribed by this requirement. Resolve design questions before implementation.
