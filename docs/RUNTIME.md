# Kuinu Nadira — Runtime

## REQ-001 — Domain Model perspective (2026-12-12)

The Runtime Explorer on `integration/nadira` now has an independently caller-authorized Domain Model projection. The ModuleRegistry derives domain nesting, class membership and currently Alive instance membership from the registered authoritative domain tree, reusing the existing `discovery.structure` inheritance and exact `instantiate`/`receiveIntents` authorization evaluation. No raw instances, hidden endpoints, registry records, policy objects, contracts or semantic data are sent to the Explorer. Domain counts cover directly visible class/instance records only. The bounded DTO has no global revision, including explicit records/authorization truncation indicators.

The Domain Model perspective uses a 192×48 left-to-right hierarchical SVG tree; empty authorized domains stay present. Declared Architecture shows classes without instantiation, while Live Runtime shows actual registered Alive instances in the same stable domain hierarchy. Node selection presents green outgoing and blue incoming possible permissions; the all-toggle groups permissions by domain, and the operation control separates intent reception from instantiation. This does not prove subscriptions or executed communication. The Ownership Tree and other perspectives retain independent projections. Search, collapse, pan/zoom and Fit reuse Explorer infrastructure.

New registry/DTO/layout tests: `tests/DomainModelProjection.test.mjs`, plus expanded `RuntimeExplorerWiring.test.mjs`/CI coverage. **Limitation:** Live Runtime changes are read at activation/explicit Refresh, not pushed automatically; browser/responsive/accessibility visual acceptance remains unverified by GitHub Actions. An authorization relation indicates possible domain access, not permitted intent type, contract compatibility, or actual subscription. The global repository issue #2 remains open; this increment does not imply full REQ-001 completion.


## REQ-001 — Declared Architecture Ownership Tree (2026-12-12)

The `integration/nadira` framework now recognizes statically accessible `ownership.children` arrays in component declarations, validated at domain-model loading against registered, fully qualified component identities (Orchestrator, InteractionComponent or Workspace). This metadata is the authority for **declared ownership**, independent of class or child instantiation, and allows the same class under several owners and recursive composition. Dynamic or statically unresolved composition must be explicitly declared; no parentage is deduced from domain membership, subscriptions, presentation or live observations. Invalid or unresolved references fail registration rather than yielding fabricated edges.

The caller-bound `discoverStructure` registry projection returns `declaredOwns` for class-to-class relationships and retains `owns` for actual live instance ownership plus `instanceOf` links. Both endpoints must independently pass effective `discovery.structure` policies before publication; `discovery.read` and behavior/execution permissions are unchanged. Limits and null global revision preserve the prior privacy and bounded-discovery guarantees. The Explorer reuses its compact 192×48 left-to-right card renderer for both modes, expands distinct authorized class paths separately, terminates recursive paths, and explicitly reports the maximum 1000 displayed path occurrences. Live mode continues to use actual `owns` edges only.

The integrated demo declares authoritative ownership from Entry through workspace/navigation, landing/documentation, Pizza Factory/supplier/consumer and rendered ICs, agent and Runtime Explorer. Runtime-only and non-component FabElement markup is not converted into fake class edges. `PizzaOven.js` is a documentation example and not a registered component. Collection member targets configured through instance-specific fulfillment remain outside generic class-to-class inference until they have an explicit site-specific static ownership contract.

Regression tests: `tests/DeclaredOwnership.test.mjs`, `tests/StructuralDiscovery.test.mjs`, `tests/RuntimeExplorerLayout.test.mjs` and `tests/RuntimeExplorerWiring.test.mjs`. Static analysis cannot prove a declared relationship always materializes at runtime; browser visual/interaction acceptance remains separately required. Exact revision verification and remaining limitations are recorded in GitHub issue #2.


## REQ-001 — Independent structural discovery (implemented on integration/nadira, 2026-12-12)

`ModuleRegistry.discoverStructure` is an internal, caller-bound read-only projection invoked by Kuinu's authenticated Gate and exposed only through the Orchestrator `discoverStructure({limit})` helper. The registry derives component identities and explicit ownership from registered classes and live instances. It returns only component class and instance IDs, names, registered component types, domains and typed `instanceOf` / `owns` edges. A parent-child edge is included only if both endpoints are structurally visible to that caller. No raw instance, component contract, behavioral state, semantic content, capability, or action handle is returned. An intentionally null revision (avoiding hidden-activity leakage) and explicit `total`, `limit`, `complete`, `truncated` fields accompany the deterministic bounded projection (default 500, maximum 2000).

`discovery.structure` is separate from `discovery.read`. An explicit component policy takes precedence; otherwise the nearest enclosing domain's structural policy applies, followed by denial when no policy is present. The existing domain access scopes are reused, with the requesting Orchestrator's real registered identity supplied by Gate rather than a caller argument. The demonstration domain grants self structural visibility. The framework root and widget subtree grant structural discovery only to `kuinu.demo` via explicit allowed caller domains; semantic permissions are unchanged. Registered Workspaces are discoverable using the same framework structural scope.

The Runtime Explorer merges independently authorized structural and semantic projections for transport but uses structural node/edge allowlists **only for Ownership Tree**; other perspectives and local semantic query continue to use semantic allowlists. The inspector can show structurally authorized identity and ownership but cannot infer or access semantic details without an independent authorized semantic read. The default is Live Runtime. A manual refresh queries current registered Alive instances, and page activation refreshes the projection. This is not a live push subscription.

**Historical limitations (superseded by the declared ownership implementation above):** At this earlier checkpoint, the registry did not publish class-level ownership and registered classes appeared as separate roots. Source-level analysis of the Pizza Factory confirms real orchestration instantiates Supplier, Consumer and PizzaFactoryPage and the UI composition declares Bakery and other descendants; these require actual application activation/materialization for live visibility. `PizzaOven.js` is a documentation-only example and is not registered by the demo. Browser/runtime acceptance remains separate from CI unit and mock wiring tests. A view with over 2000 structurally visible records is explicitly incomplete, never silently complete.

Descriptive source-level baseline, not a normative specification or an instrumented runtime test. Read ARCHITECTURE.md and PROTOCOL.md for intended guarantees; REQUIREMENTS.md for future work. Source paths below are relative to public/kuinuCore unless otherwise stated.

## 1. Bootstrap and registry

Kuinu.js is the runtime entry point. start initiates its lifecycle; bootstrap constructs Messenger, connects registry authorization and class/target resolution through Gate, exposes a restricted Messenger capability object, and initializes breakpoint management. ModuleRegistry resolves domain/class declarations and registers live instances. Gate provides protected service invocation. The domain model is configured in public/config/domainModel.json. Exact bootstrap ordering beyond these verified operations remains to be audited.

## 2. Instantiation and layers

Kuinu provides factories for FabElements, Workspaces, Orchestrators and APIs. Orchestrator maintains a local typed instance registry and delegates creation through Gate. Instance registration records identity and owner in ModuleRegistry. API creation explicitly registers the instance, initializes Messenger, then applies instantiation subscriptions.

InteractionComponent and Orchestrator keep instance definitions by layer. Class declarations provide contracts; protected layer APIs select the corresponding definitions. Both maintain separate external state machines per layer. Orchestrator retains a shared internal lifecycle and a default-layer state-machine compatibility reference. Its older storage-only migration comment does not describe the entire current implementation.

## 3. Identity and subscriptions

Messenger.js registers entity identity, token, owner, layer contracts and receive handler. Registry authorization and subscription compatibility are distinct. Kuinu's applyInstantiationSubscriptions first attempts the automatic child-to-owner connection, then applies explicitly declared owner-to-child outbound intents and child-to-recipient connections. Instantiation connection failures trigger Messenger and registry unregister operations; full cleanup of other resources is not established by this observation.

Class subscriptions require explicit intents and endpoint authority. See PROTOCOL.md section 11 for the source-verified Navigation/Collection example. Collection has empty intent contracts and does not relay NavItem messages. NavItem addresses its Navigation ancestor; Navigation emits its own event after handling itemClick.

## 4. Data resolution

DataResolver.resolveInputContract selects the requested layer model and rejects undeclared attributes. It tries resolve entries in declaration order:
- value: retrieve supplied fulfillment.
- binding: retrieve and invoke the binding, awaiting its result.
- derive: recursively resolve the source attribute, then apply modifier; an explicit method.layer can select another model.
- callback: return an asynchronous function that retrieves callback fulfillment.

The first non-undefined result wins; otherwise entry.default is returned. DataResolver validates non-undefined resolved input values and defined defaults using ContractHandler.validateValue; incompatible values throw TypeError. Recursive derivations track model and attribute pairs and reject cycles. Output resolution retrieves fulfillment, invokes bindings, and returns values or callbacks; it does not independently apply the input type-verification path. Callback invocation semantics and integration coverage warrant further review.

## 5. Intent dispatch and state machines

Messenger resolves recipients, checks identity, authorization, subscription and contracts. Synchronous dispatch returns the execution response; asynchronous dispatch can return accepted before completion. Exact validation and error paths require further audit.

Both InteractionComponent and Orchestrator resolve inbound mapping alternatives using first matching instance selector, then class selector, then generic rule. Rules must have a nonempty action string; instance and class selectors cannot coexist in one rule. Exactly one action is selected. Missing mapping returns ignored with reason intentNotMapped. The selected layer's external state machine executes the action. This agrees with revised PROT-018.

StateMachine.js validates requestor/token, action availability and transition definition, prevents duplicate running actions, evaluates guards before state mutation, enters interState, invokes the action, and enters target if the transition revision still matches. Failure does not automatically restore source state. The finally block removes the running-action lock and invokes the state-change hook for entered transitions. Responses include executed, ignored and failed; strict or non-response paths may throw. A valid false result is not inherently a failed action. Explicit failure transitions are REQ-004.

## 6. UI composition and rendering

InteractionComponent.renderContent iterates registered layers in order. renderLayer selects a UIdefinition version, iterates declared element IDs, evaluates creation conditions for missing elements, resolves parent references (including explicit parentLayer), and delegates element creation with style, events, parameters, subscriptions and contract fulfillment. Existing elements are not recreated by this creation loop. Each layer's onRender hook runs afterward.

Collection resolves className, idField and contract fulfillment to create item components. FabElement is the rendering primitive. Detailed refresh, responsive reparenting, collection caching and disposal paths remain to be verified. Direct UI event handlers emitting intents exist and should be reviewed against PROT-017.

## 7. Workspace presentation and settings

Workspace serializes presentation operations through its presentation queue. It verifies the claim owner and existing presentation owner. A present request validates the entity and slot, accepts coexist or replace (case normalized), sets structural parent, materializes if necessary, and records visibility. Moving an existing presentation to another slot requires withdrawal first.

Workspace exposes `present`, `withdraw` and `resolveTarget` as named
services. The service boundary validates declared inputs and results
independently of the fulfillment implementation. Orchestrators invoke
`present` and `resolveTarget` through their Workspace Gate connection;
Kuinu invokes `withdraw` during presentation cleanup. Caller identity remains
the ownership authorization input.

show and hide update visibility of an existing record; withdraw parks the entity and deletes the presentation record. Slot resolution calls resolvePresentations and moves visible/parked entities accordingly; modal activation follows whether visible records exist. Withdrawal is not equivalent to destruction.

Priority, capacity, hidden claims and Replace/Coexist follow PROTOCOL.md §8. Workspace computes all slot resolutions before moving shells. Claims execute sequentially; failed admission, reveal or show/hide/withdraw attempts restore the prior record and reconcile placement, preserving the original error. Recovery is not a DOM transaction; failed withdrawal may change record insertion order.

FabElement queues pending/reveal changes with style refresh. Modal reveal precedes admission; native dialog display is restored before showModal, and close precedes hiding. Existing open dialogs are retained. Orchestrator tracks Workspaces before requesting presentation and independently notifies them on state changes; failures are logged per Workspace. StateMachine does not await these notifications. No coalescing or tracking cleanup is implemented.

Invisible remains in the default and demo slot declarations but is not accepted by the current request handler (REQ-008). Fallback policy is REQ-005. Native focus, Escape/cancel, transient replacement visibility and notification fan-out remain unverified. See CURRENT_STATE.md for regression evidence.

IC setting access traverses structural parents to the nearest Workspace; Orchestrator reads its associated Workspace settings. Consumed settings are declared in settingsContract. Explicit underlying Workspace links resolve cumulative effective settings with nearest-local precedence. Workspace contexts expose effective values, local settings, declarative baselines and setting provenance; authorized Orchestrator services update local values or remove overrides. Updating a Workspace does not automatically refresh consuming ICs: the Settings demonstration uses declared owner-to-IC intents to rerender affected consumers.

Structural discovery represents live Workspace slot shells as
`workspaceSlot`-role instance records. Their actual parent Workspace is
established by authorized structural parentage and shared ownership. The
Runtime Explorer uses these records for visual grouping but excludes them
from actual Workspace and ownership counts.

## 8. API invocation

API.js resolves a declared service and rejects unknown or reserved input arguments. It validates declared parameter types and optionality, merges configured parameters, resolves URL relative to document.baseURI and constructs a fetch request. Same-origin requests add X-Kuinu-Request and same-origin credentials. GET/HEAD use query parameters; other methods serialize JSON.

Response configuration supports json, text and raw formats. Fetch/parse errors invoke configured error rules before rethrowing. Response rules can match external conditions and dispatch declared action sequences; unmatched non-success HTTP responses throw. Optional transform processes the result. No declarative retry guarantee is established (REQ-006). Orchestrator has API data caching helpers; cache semantics remain to be audited.

## 9. Removal and cleanup

InstanceLifecycle maintains owner, lifecycle state, execution completions and terminal failure in a WeakMap. ModuleRegistry registers instances and binds lifecycle guards. Ancestor closure rejects new work in a closing subtree. Gate, Messenger, StateMachine, callable contract fulfillment and FabElement event/responsive callbacks track admitted execution; arbitrary detached application work and nonblocking observers are not comprehensively tracked.

Kuinu coordinates owner-authorized destruction through requestDestruction and destructionStatus. Orchestrator and IC layer helpers destroyOwnedInstance(entity) and destructionStatus(entity) call these capabilities through Gate. Admission returns without awaiting cleanup. InstanceLifecycle discovers the subtree, drains tracked executions, prepares all discovered nodes, then releases resources sequentially in reverse traversal order. Workspace preparation drains its presentation queue, detaches presentations and structural slots, and removes claims and reverse tracking. Lifecycle eligibility filters presentation resolution; movement and modal activation recheck eligibility. Workspace slots currently share the Workspace's owner, so independent destruction of a Workspace does not automatically destroy its sibling slots.

Resource cleanup removes presentation claims, unregisters responsive entries, aborts FabElement listeners and removes shells, releases contract records, unregisters Messenger and registry entries, and revokes Gate connections. Privileged Gate cleanup calls are restricted to the designated cleanup capabilities. Failed cleanup records DestructionFailed and retains the original error; no automatic retry or rollback. Registration rollback remains a separate path and marks InitializationFailed.

This is source-inspected implementation, not a verified destruction guarantee. Overlapping destruction operations, presentation races, independent slot lifetime, external structural children, contract reverse-index retention and detached asynchronous work remain verification concerns. Reusable dematerialization is deferred. Withdrawal is not destruction.

## 10. Audit status

This baseline records inspected source behavior, not exhaustive conformance. Open inspection: complete bootstrap and factory ordering, Gate handshake, contract validation and result compatibility, class subscription lifetime, action-sequence execution, responsive and collection refresh, native presentation integration, API caching and result validation, and destruction integration. Known differences or limitations include direct UI intent emission, and unimplemented Invisible presentation. The single-action mapping decision is resolved, not a runtime defect. No runtime modifications are made by this document.

### Collection reconciliation

Collection remains an ordinary IC. Its repeated render action reconciles normalized IDs, retaining existing instances, registering new children and removing obsolete declarations through removeUIcomponent. That helper acknowledges destruction rather than awaiting cleanup. reorderOwnedChildren validates ownership and common structural parentage and moves materialized shells. Pending removals prevent immediate reuse of the same ID. Retained item bindings preserve their original ID scope; reconciliation does not itself guarantee a retained item's data refresh. Partial successful operations are retained on failure. Runtime integration verification remains pending.


## Backend consolidation
Runtime and migrations share logical database declarations and environment connection settings, using separate accounts. The example TCP connection is 127.0.0.1; migration requires explicit local development enablement or a supported Unix socket connection. Journal names and utf8mb4 are currently fixed supported values. Authentication/session architecture is unchanged. All seven isolated backend dispatch checks and 49 JavaScript tests passed in the user-confirmed Review 09 checkpoint. Backend checks do not execute database procedures; end-to-end verification remains required.

## Runtime Explorer — capability exposure and agentic execution

The Explorer agent now consumes authorized entity knowledge and can discover
capability exposure for exact live runtime identities. It has no direct
registry, DOM or implementation-method route. Execution revalidates exposure,
target availability and ordinary Messenger governance, and returns structured
execution outcomes. Pizza Factory capabilities are declared on the actual
Factory, Supplier and Consumer orchestrators and include `agentic: true`
entries for the demonstrated workflows.

## Runtime Explorer — issue #13 Phase 3 executable architecture (2026-12-12)

The opted-in public demo registers `kuinu.demo.ExplorerOrchestrator`,
`ExplorerPageIC`, `RuntimeGraphIC`, `GraphControlsIC` and `NodeInspectorIC`.
`EntryOrchestrator` owns the explorer orchestrator and activates it through
the existing navigation and `EntryWorkspace` presentation flow. The
explorer orchestrator creates the page lazily and retrieves only caller-bound
`discoverSemantics` and `describeSemantics` results from REQ-001.
It does not read `ModuleRegistry`, `SemanticGraph` or raw instances directly.

The page composes graph, controls, inspector and the existing `PromptComponent`.
Explicit instantiation subscriptions connect orchestrator-to-page and
page-to-graph/inspector; ordinary child-to-owner subscriptions carry selections,
perspective/filter changes, refresh and prompts. UI data is a bounded,
normalized, authorization-filtered projection with a maximum of 100 discovered
nodes and 500 relationship edges. The graph renders only explicitly known
relationship types, escapes labels/attributes, and distinguishes supported
perspectives from missing evidence. Queries are deterministic local read-only
semantic-ID matching, **not an AI agent response**. Observed query calls are
identified as such; no protocol activity is invented.

**Current REQ-001 consumer boundary limitations:** no authorized live-instance
projection, no presentation/hidden status, no consumer-visible revision or
notification stream, no authorization/subscription metadata projection, and
no observed protocol event stream. Consequently the explorer cannot yet satisfy
the complete full-root runtime graph, instance inspector, domain overlays,
real agent queries, or execution/activity perspectives. These must be supplied
through the existing trusted REQ-001 projection/consumer interface and
separately authorized agent/tool endpoint, not by disclosing private registry
snapshots or bypassing Gate. Manual refresh and refresh upon activation are
currently supported; ongoing polling is intentionally absent.

Verification of this executable skeleton is GitHub Actions push run
[49010766717](https://github.com/TheFab42/kuinu/actions/runs/49010766717)
at commit `0d700422c6fee7660e4e63b03e575cc4478305b5`:
KPA 425 compatible / 0 incompatible / 14 indeterminate, 31 KPA tests passed;
4 pure authorized-projection checks and 1 interaction-component transport
harness check passed. Existing demo and semantic focused suites passed.
The runtime IC harness uses a mocked messenger, not a full Kuinu/browser
integration. Actual browser rendering, module-registry discovery opt-in
authorization, same-class live instances, lifecycle updates and AI backend
integration have not been independently validated.

This section records the Phase 3 skeleton, not Phase 4/5 completion or
acceptance of the full issue.

## Runtime Explorer — Ownership Tree implementation (2026-12-12; REQ-001 #2)

The former **Structure** perspective is named **Ownership Tree**. It uses one
`RuntimeGraphIC` rendering path for both Declared Architecture and Live Runtime,
with a deterministic left-to-right ownership forest. Independent roots remain
independent, depth grows horizontally and sibling breadth vertically. Parents
are centered between their first and last displayed children; orthogonal
connectors share a vertical branch segment. Nodes are compact, with name/ID,
class, domain and the **same icons/colors as the Components page**, imported
from `componentAppearance.js`. Initial rendering retains native card size
and supports scroll and zoom; **Fit view** is explicit. The existing selection
and inspector intent path remains in use. Non-ownership perspectives retain
their existing implementations.

The projection is read-only and caller-bound. The trusted registry supplies
the actual registered component role and scoped instance ID; the semantic
graph/resolver returns only authorized summaries. The Explorer retains
allowlisted fields and explicitly authorized `instanceOf` and `owns` edges.
Live ownership is drawn **only** from `owns` edges whose two endpoints are
authorized, and instance type/class/domain is shown only when its authorized
class identity is also available. `contains` is domain/class containment and
MUST NOT be substituted for ownership. Presentation, composition,
subscription, authorization and semantic edges likewise never imply an owner.
Live workspace slot shells are grouped beneath the actual workspace only when
authorized `parentOf` structural parentage and matching `owns` identity show
that they share the same owner. This does not infer workspace identities or
ownership from instance IDs.
Unknown or hidden owner endpoints do not become fabricated parents.

**Known limitation:** the current declarative graph does not expose a
first-class class-to-class ownership declaration. Declared Architecture can
display only authorized, registered component classes as independent roots
with the limitation stated in the view; it cannot claim a declared ownership
hierarchy. Live Runtime requires both authorized instance and class metadata,
so an instance whose class metadata is unavailable is excluded. The
100-node / 500-edge discovery bound and lack of browser integration testing
remain. Absence of an edge is not proof that no owner exists.

Remote KPA, semantic, Explorer and demo verification results are recorded
in [issue #2](https://github.com/TheFab42/kuinu/issues/2).

## Package 6 — presentation and settings runtime

`Workspace` enqueues presentation operations and resolves them through
`resolvePresentations`. Records distinguish entity instance, slot, owner,
visibility and sequence. `coexist`, `replace` and `stay` are deterministic
policies; priority is resolved per presentation record and equal priority uses
sequence.

Workspace settings use `#localSettings`, `#declaredSettings` and an optional
explicit `underlyingWorkspace`. `settingsContext()` resolves explicitly linked
layers and reports provenance. `updateSettings` and `removeSettings` are named
protected services with caller authorization through the existing Workspace
Gate connection. InteractionComponents resolve the structural presentation
Workspace and read the effective context on render. The Settings & Localization
demonstration exercises these mechanisms using one owning Orchestrator, three
nested Workspaces and three settings-consuming InteractionComponents; refresh
delivery is an explicit declared intent rather than automatic framework
invalidation.
