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
- Support explicitly declared semantic resolution mechanisms for context-specific meaning at runtime, including changes during an instance's lifetime. Dynamic semantics complement static semantics; they must not modify immutable contract structures.
- Keep semantic resolution dependencies explicit and resolution deterministic. Contextual meaning may be supplied through existing input contracts, without requiring components to know their wider application context.
- Distinguish dynamic meaning (why an instance exists in its current context) from dynamic knowledge (what is currently true). Changing data, availability and behavioral constraints should be exposed through data, bindings, services, dynamic enums and state machines rather than duplicated in semantic descriptions.
- Semantics remain descriptive. Neither static nor resolved semantic descriptions implicitly introduce executable constraints or alter authorization, contracts or permitted behavior.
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
- Multiple PizzaSelector instances can expose distinct contextual purposes (e.g. selecting pizza for different consumers or quality inspection) while retaining identical class contracts. A changed contextual purpose is reflected in subsequent semantic resolution without changing the contract.
- A pizza ingredient shortage is represented by current availability through a service, binding or dynamic enum, not by rewriting the Bakery's semantic purpose.
- An authorized agent can discover relevant context and exposed capabilities of the current application composition.
- Unauthorized semantic information and capabilities are not exposed; action requests still use existing protocol and state-machine boundaries.
- The Pizza Factory or Pizza Agent demo demonstrates contextual discovery without a separately maintained knowledge description.

### Open design questions

- Settings merge and conflict precedence, including removal and overrides.
- Graph traversal scope, edge types, identity, cycle handling and authorization granularity.
- Class versus instance semantic declaration and resolution syntax, including explicit resolver declarations, fulfillment, dependency tracking and refresh/invalidation of contextual meaning. Investigate reuse of the dynamic enum resolution pattern; no specific syntax is prescribed.
- Exposure of runtime attributes and currently permitted actions.
- Query interface, snapshots, caching and invalidation.
- Relationship to the future generalized Interface and migration of Workspace.

No runtime implementation is prescribed by this requirement. Resolve design questions before implementation.

## REQ-002 — Lightweight Layout IC and Structural Proxy

- Status: Proposed extension
- Priority: Unscheduled
- Architecture: ARCH-018–020, ARCH-034–037

### Objective

Enable an Orchestrator to coordinate a dynamically composed group of ICs without requiring a dedicated Workspace for structural arrangement.

### Requirements

- A Layout IC provides a declared structural layout, such as a grid in its inner shell.
- The Orchestrator retains ownership, lifecycle responsibility, data sourcing and business coordination for participating ICs.
- Participating ICs may reference the Layout IC as structural parent and declare placement through layout styling.
- Provide transparent intent proxying where required, following the established Collection pattern and preserving authorization and subscription boundaries.
- Do not introduce Workspace presentation policies or business logic into the Layout IC.

### Proposed acceptance criteria

An Orchestrator can instantiate, arrange, coordinate and remove context-dependent ICs within a shared Layout IC without transferring ownership or requiring a dedicated Workspace. Authorized communication continues to follow the existing protocol.

### Open design questions

Instantiation and placement contract, proxy routing scope, cleanup, responsive layout and reuse of Collection mechanisms.

## REQ-003 — Modality-Independent Interface

- Status: Agreed architectural direction; investigation pending
- Priority: Unscheduled
- Architecture: ARCH-015, ARCH-037, ARCH-041–044

### Objective

Generalize Workspace into an interface abstraction supporting multiple interaction modalities, with visual rendering as one mode rather than a mandatory capability.

### Requirements

- Preserve the separation between application behavior and interaction exposure.
- Investigate visual render-space, conversational and agentic modes under a common Interface abstraction.
- Expose capabilities through existing semantics, contracts, intents and authorization boundaries.
- Distinguish agentic interface responsibilities from the agent's reasoning and planning.
- Permit headless application behavior and direct authorized communication without an Interface.
- Preserve compatibility with runtime semantic graph and context resolution (REQ-001).

### Proposed acceptance criteria

A representative application operation can be discovered and requested through visual and agentic interaction without duplicating application behavior or granting modality-specific privileges.

### Open design questions

Interface lifecycle, mode composition and simultaneous use, presentation policies across modalities, semantic graph integration, compatibility and migration of existing Workspaces, and support for alternative IC rendering technologies.

Implementation order relative to REQ-002 is not decided. No class structure or migration is prescribed.

## REQ-004 — Explicit State Machine Failure Transitions

- Status: Agreed requirement; design pending
- Priority: Unscheduled
- Architecture: ARCH-026–029

### Objective

Allow developers to explicitly declare recovery transitions for failed state-machine actions, without introducing implicit rollback or concealing partial execution.

### Requirements

- If an action fails after entering its declared intermediate state, the default behavior is to remain in that intermediate state.
- Support an optional, explicitly declared failure transition to a developer-selected state.
- Do not automatically restore the source state or enter the successful target state on failure.
- Preserve the distinction between execution failure and a valid negative business result. A negative business result must not implicitly trigger a failure transition.
- A failure transition changes behavioral state; it does not implicitly undo side effects, compensate completed actions or provide transactional guarantees.
- Preserve the original execution failure in the protocol response, including when a declared failure transition is performed.

### Proposed acceptance criteria

- An action entering Baking and subsequently throwing remains in Baking when no failure transition is declared.
- With an explicitly declared failure transition to BakingFailed, the same failure enters BakingFailed and remains observable as an execution failure.
- A valid negative business result does not implicitly trigger the failure transition.
- Previously completed side effects are not automatically rolled back.

### Open design questions

Declaration syntax, eligible failure categories and execution phases, failure-transition validation, handling failures during recovery, and interaction with concurrent actions and sequential intent mappings.

Verify current intermediate-state failure behavior against the runtime before implementation. No specific syntax or runtime implementation is prescribed.
