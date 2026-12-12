> Historical baseline (8 December 2026). Superseded by [Architecture](../ARCHITECTURE.md), [Protocol](../PROTOCOL.md), [Runtime](../RUNTIME.md), [Current State](../CURRENT_STATE.md) and [Requirements](../REQUIREMENTS.md). Not authoritative for current development.

# Kuinu Nadira — architecture roadmap

8 December 2026. Companion to [architectural baseline](NADIRA-ARCHITECTURE.md). Items below are agreed directions or outstanding investigations, not implemented guarantees. Ordering is a proposed dependency-based sequence, not a release commitment.

## 1. Consolidate and verify the current baseline

- Test direct-owner automatic subscriptions, explicit outbound subscriptions, sibling connections, duplicate/additive subscriptions, empty intersections and domain rejection.
- Test two independent navigation trees, nearest-ancestor resolution, nested collections, derived/double-derived ICs, API/Auth flow and Kindergruppe migration.
- Verify destruction and cleanup of Messenger registrations, Registry identities, Gate connections and ContractHandler references; ensure failed instantiation rolls back completely.
- Establish subscriptions before any lifecycle hook that may emit intents. Current factory installs them after internal initialization; review atomicity and failure cleanup.
- Review recursion detection and global action target resolution (especially all/unique and unrelated ownership trees).
- Validate intentMapping at initialization, including selector shapes, ambiguity and duplicate rules; clarify instance selector scope.
- Strengthen contract validation beyond name/layer matching: payload schemas, output value types, API result schemas and inherited-layer compatibility.
- Review remaining legacy helpers, error messages, missing backend diagnostics and obsolete proxy references. Decide whether to retire the legacy subscriptions array and asynch spelling after migration.

## 2. Authentication and backend reliability

Complete real AuthOrchestrator flow: CredentialsRequired, UpdatingCredentials, RetryingAccess, Authenticated; presentation priority and replacement; session validity and expiry; queued retries after successful authentication and re-entry on failure. Define retry limits, cancellation and duplicate-request handling. Keep credentials and session management out of UI components. PHP verifies password hashes and manages session keys; stored procedures enforce authorization. Continue reproducible sanitized database migrations and least-privilege grants for demo/development environments.

## 3. Settings and dynamic contracts

Workspace localSettings and effectiveSettings: recursively merge inherited objects, replace arrays/primitives, expose read-only effective values. settingsContract describes supported settings; instance configuration supplies behavior. Define scope and propagation explicitly.

Dynamic constraints: static metadata may describe a resolver reference (for example enum: {resolve: "availableBondTypes"}); instance definition supplies the resolver. Runtime context exposes currently available options and execution revalidates them. Keep static declaration immutable and serializable.

## 4. Presentation modalities and agent interaction

presentationContract describes supported modalities such as visual and structured, not slots, priority or layout. Workspace supplies presentation context; Orchestrator requests presentation; IC provides the representation. Structured presentation should support headless interaction, voice or agent-generated UI without changing deterministic business behavior.

Maintain three distinct layers: static external declaration, private executable instance definition, and authorized runtime interaction context (current values, options, available interactions and presentations). Semantics is descriptive, not an authorization mechanism.

Future Agent Gateway: discover, invoke, observe, interact and subscribe through explicit authorized interfaces. Agents may reason about interaction choices, but Kuinu remains the deterministic authority for execution, contracts and state transitions. Do not expose arbitrary internal methods or treat descriptive metadata as permission. Define discovery/exposure metadata separately from authorization.

## 5. Headless operation and persistence

Explore headless Workspace/IC representations and persistence of business state. Keep agent conversational state separate from runtime interaction state and persistent business state. Define restoration, identity, lifecycle and security semantics before implementing persistence.

## Review discipline

Update the baseline only when an architectural decision is adopted; record implementation and verification status separately. Do not mark roadmap work complete solely because a declaration or proof of concept exists.

## Nadira release scope update — 8 December 2026

Workspace settings and dynamic enums are the final functional extensions for Nadira. Session handling is deferred to Kindergruppe; agent gateway, structured presentation and persistence are later releases.

Implemented: Workspace settings are immutable recursive merges of parent Workspace settings and local settings supplied through instantiateWorkspace. IC and Orchestrator protected setting(name) checks the layer settingsContract. IC reads the nearest presentation Workspace through its parent chain. SettingsDemo in the demo footer exercises inherited color and local fontSize.

Implemented: static dataContract entries may contain enum arrays or enum: {resolve: "resolverName"}. Instance enumResolvers contains async or synchronous functions. Protected enumOptions({direction,type,name,context}) resolves options; validateEnum({direction,type,name,value,context}) re-resolves and checks membership. Defaults are input/value. Validation is explicit at the call site, not yet automatically enforced by all data/intent/API execution paths. Resolver context is supplied by the caller. SettingsDemo exercises output enum discovery and validation. Browser smoke testing, reparenting behavior, invalid-value tests and release hardening remain outstanding.
