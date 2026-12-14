# Kuinu Nadira — Current State

## REQ-001 — Domain Model perspective (2026-12-12)

The Runtime Explorer on `integration/nadira` now has an independently caller-authorized Domain Model projection. The ModuleRegistry derives domain nesting, class membership and currently Alive instance membership from the registered authoritative domain tree, reusing the existing `discovery.structure` inheritance and exact `instantiate`/`receiveIntents` authorization evaluation. No raw instances, hidden endpoints, registry records, policy objects, contracts or semantic data are sent to the Explorer. Domain counts cover directly visible class/instance records only. The bounded DTO has no global revision, including explicit records/authorization truncation indicators.

The Domain Model perspective uses a 192×48 left-to-right hierarchical SVG tree; empty authorized domains stay present. Declared Architecture shows classes without instantiation, while Live Runtime shows actual registered Alive instances in the same stable domain hierarchy. Node selection presents green outgoing and blue incoming possible permissions; the all-toggle groups permissions by domain, and the operation control separates intent reception from instantiation. This does not prove subscriptions or executed communication. The Ownership Tree and other perspectives retain independent projections. Search, collapse, pan/zoom and Fit reuse Explorer infrastructure.

New registry/DTO/layout tests: `tests/DomainModelProjection.test.mjs`, plus expanded `RuntimeExplorerWiring.test.mjs`/CI coverage. **Limitation:** Live Runtime changes are read at activation/explicit Refresh, not pushed automatically; browser/responsive/accessibility visual acceptance remains unverified by GitHub Actions. An authorization relation indicates possible domain access, not permitted intent type, contract compatibility, or actual subscription. The global repository issue #2 remains open; this increment does not imply full REQ-001 completion.


## REQ-001 — Declared Architecture Ownership Tree (2026-12-12)

The `integration/nadira` framework now recognizes statically accessible `ownership.children` arrays in component declarations, validated at domain-model loading against registered, fully qualified component identities (Orchestrator, InteractionComponent or Workspace). This metadata is the authority for **declared ownership**, independent of class or child instantiation, and allows the same class under several owners and recursive composition. Dynamic or statically unresolved composition must be explicitly declared; no parentage is deduced from domain membership, subscriptions, presentation or live observations. Invalid or unresolved references fail registration rather than yielding fabricated edges.

The caller-bound `discoverStructure` registry projection returns `declaredOwns` for class-to-class relationships and retains `owns` for actual live instance ownership plus `instanceOf` links. Both endpoints must independently pass effective `discovery.structure` policies before publication; `discovery.read` and behavior/execution permissions are unchanged. Limits and null global revision preserve the prior privacy and bounded-discovery guarantees. The Explorer reuses its compact 192×48 left-to-right card renderer for both modes, expands distinct authorized class paths separately, terminates recursive paths, and explicitly reports the maximum 1000 displayed path occurrences. Live mode continues to use actual `owns` edges only.

The integrated demo declares authoritative ownership from Entry through workspace/navigation, landing/documentation, Pizza Factory/supplier/consumer and rendered ICs, agent and Runtime Explorer. Runtime-only and non-component FabElement markup is not converted into fake class edges. `PizzaOven.js` is a documentation example and not a registered component. Collection member targets configured through instance-specific fulfillment remain outside generic class-to-class inference until they have an explicit site-specific static ownership contract.

Regression tests: `tests/DeclaredOwnership.test.mjs`, `tests/StructuralDiscovery.test.mjs`, `tests/RuntimeExplorerLayout.test.mjs` and `tests/RuntimeExplorerWiring.test.mjs`. Static analysis cannot prove a declared relationship always materializes at runtime; browser visual/interaction acceptance remains separately required. Exact revision verification and remaining limitations are recorded in GitHub issue #2.


## REQ-001 structural discovery implementation checkpoint — 2026-12-12

Independent `discovery.structure` with nearest enclosing domain inheritance and component-level override has been implemented in ModuleRegistry; existing semantic `discovery.read` remains unchanged. Kuinu's authenticated Gate and the Orchestrator facade now expose a bounded structural-only DTO. Demonstration and framework Workspace/widget policies grant structural identity without global semantic visibility. Runtime Explorer's **Live Ownership Tree** is the default and uses the structural projection; semantic perspectives, local queries and semantic inspection remain separately authorized. Component lifecycle `Alive` records, deterministic sorting, authorized endpoints and explicit truncation are enforced. The structural tests validate caller identity, domain inheritance, negative overrides, bounded discovery, semantic isolation and lifecycle unregister; Explorer's mock harness validates structural-only rendering and perspective boundaries. Source-confirmed PizzaOven is documentation-only, not a registered or instantiated Factory component.

The previous Ownership Tree screenshot remains historical and is **not** proof of new browser acceptance. The following sentence reflected the pre-implementation checkpoint: declared class ownership was unavailable then. The newer implementation above supersedes this historical limitation. Browser validation of activated Pizza Factory's full actual subtree, Workspace visibility, refresh after page changes, and responsive SVG rendering is outstanding. See issue #2 for exact branch commits and CI evidence.

Living component-level implementation review. Baseline: feature/protocol-response, Nadira 5.0.0-rc.1 source version marker. This is not release certification. Architecture and protocol documents define intended guarantees; this document records inspected implementation, deviations and verification limits.

## REQ-001 Ownership Tree implementation checkpoint — 2026-12-12

On `integration/nadira`, Runtime Explorer's Structure perspective was replaced
with **Ownership Tree**. The current implementation draws authorized ownership
forests left-to-right, renders separate root trees with shared orthogonal branch
segments, and reuses the Components page icons and colors. The same rendering
path serves Declared Architecture and Live Runtime; selection/inspector, zoom,
scroll and explicit Fit remain available. Source and runtime-style mock tests
exercise class/instance role metadata, multi-root forests, breadth/depth and
authorization endpoint filtering. Other perspectives retain their existing
code paths. See RUNTIME.md for the data contract.

**Not yet complete REQ-001 acceptance:** the authoritative declarative resolver
does not expose class-to-class ownership, so Declared Architecture presents
independent authorized classes rather than inventing a hierarchy. Live mode
requires both authorized instance and class records. Real browser interaction,
visual contrast/layout inspection and end-to-end registry/navigation acceptance
remain unverified in this execution environment. Remote KPA/tests provide
source and harness evidence, not browser proof. The remaining REQ-001 V2–V7
capability gaps tracked in issue #2 are separate and have not been silently
declared delivered.

## Current release checkpoint — 2026-12-11

Nadira, branch `feature/protocol-response`: reviews 01–09 completed at their source and applicable isolated automated checkpoints. Review 10 is in progress; release readiness is not established.

Latest user-confirmed results: 49 JavaScript tests passed (67.218125 ms), 7 PHP dispatch checks passed, no failures. Source readback is not runtime verification.

Current implementation includes serialized FabElement refresh, Workspace presentation resolution and recovery, owner-authorized destruction, keyed Collection reconciliation, optional backend parameters with explicit defaults and distinct HTTP failure semantics.

Remaining release verification: browser startup/navigation, Pizza Factory and agent demo, real Collection materialization/reordering and retained data refresh, native modal behavior, lifecycle cleanup and overlapping destruction, frontend API consumer compatibility, HTTP/database integration. Fix demonstrated release defects; defer new features and speculative improvements. Known limitations remain in RUNTIME.md and the historical reviews below.

## KPA development checkpoint — 2026-12-12

Branch feature/protocol-analyzer, analyzer revision 9310124: maintainer confirmed 30/30 KPA tests passed (504.530375 ms), zero failures/skips. Full analysis produced 330 compatible, 0 incompatible and 13 indeterminate findings, including 165 compatible authorization checks. See KPA_ARCHITECTURE.md for exact coverage, limitations and CLI commands. KPA is now integrated into the AI development workflow. Two redundant runtime declaration cleanups (NavigationInteractionComponent and BasicWidgets) were made during analyzer development; browser regression remains outstanding. KPA tests do not replace the separate 49 JavaScript runtime tests and 7 PHP dispatch checks recorded above. Cold-start AI development experiment remains pending.

The following review records are historical checkpoints. Later entries supersede earlier status statements where applicable; they are not an additional current task list.

## Review 01 — Runtime infrastructure

### Kuinu.js

Responsibilities: bootstrap through internal state machine; initialize Gate, registry, Messenger, contract handling and responsive infrastructure; construct/register framework instances; create root Workspace and entry Orchestrator.

Interfaces: public start/id/version metadata; protected Gate services for factories, module lookup, Workspace connection, materialization and responsive registration.

Implemented corrections: mandatory element/Workspace/Orchestrator factory arguments reject; missing FabElement class rejects; duplicate Booting action and malformed laptop grid corrected (49c2fa2). IC activation and Orchestrator initialization require true; IC/Orchestrator/API post-registration failures attempt Messenger and live-registry cleanup independently, preserving original failure. BreakpointManager uses instance-keyed Map and initializes private lastWidth (ac10fc1).

Open findings:
- High: cleanup is registration-only, not complete destruction. Contract registrations, descendants, responsive entries, DOM resources, Gate connections and asynchronous work require coordinated lifecycle review. Constructor failures and registration failures before guarded blocks are not covered.
- Medium: missing Orchestrator class branch still logs rather than throws; registry lookup normally throws first. Workspace connection validation also retains logging/return behavior.
- Medium: responsive unregistration and resize listener lifecycle require integration review.
- Planned: Invisible presentation advertised in default policies but not implemented (REQ-008).

Verification: first factory corrections received user smoke-test feedback (works generally, unspecified minor errors remain). Latest lifecycle changes source readback verified, runtime tests outstanding.

### ModuleRegistry.js

Responsibilities: load Domain Model, validate class declarations, resolve modules and class subscriptions, enforce domain instantiation/intent authorization, track live instance identities.

Interfaces: protected Gate registration/unregistration, module resolution, authorization and owner-scoped synchronous lookup; domainTree exposes metadata rather than live entities. Legacy public instance registry interfaces removed (f6aa90f).

Implemented: explicit domain authorization, ambiguity rejection, class metadata before construction, weak live-instance references and recursive live identity removal. Legacy registry view now protects nested owner nodes and metadata while preserving component identity; duplicate legacy registration throws (13776c2).

Open findings:
- High: verify consolidated registry failure/removal paths and add identity/ownership regression tests. Legacy parallel registry removed; owner-scoped lookup rejects ambiguity.
- Medium: transitional unqualified class lookup remains; review migration when appropriate.
- Verification: targeted changes confirmed on readback, full-file equality check did not pass; runtime tests outstanding. Do not classify encapsulation as comprehensively verified.

### Gate.js

Responsibilities: protected technical capability exchange, distinct from application Messenger intents. Owner token authorizes exposure; one-time handover token identifies offered service and target entity; accepted services keyed by entity identity in WeakMap; reciprocal services optionally established.

Interfaces: constructor, expose, accept, invoke, parentClass. Private token verification and reciprocal acceptance.

Implemented correction: invalid mandatory construction and missing invocation arguments/service/function throw (a1ee3bd). Technical exceptions are appropriate here rather than full application protocol responses.

Open findings:
- High: handshake failure semantics remain inconsistent; expose does not await/report acceptance, invalid tokens and missing accepted services may log/return. Verify callers and define explicit rejection behavior before changing handshake contract.
- Medium: reciprocal acceptance can potentially leave unilateral connection; determine whether reciprocal capability is mandatory per connection.
- Medium: explicit revocation and destruction integration not established.

Verification: source readback verified; user smoke test of initial Gate and Kuinu corrections generally successful with unspecified minor errors. No dedicated handshake regression tests executed.

## Review 02 — Communication and contracts

### Messenger.js
Responsibilities: identity, domain authorization, instance/class subscriptions, layered intent dispatch, execution responses and action sequences. Protected Gate access exposes registration, subscription, dispatch and sequence services.
Corrections: optional parameter declarations, compatibility and runtime validation; sequential sequences interrupt on ignored/failed outcomes, preserving response (4f18dbd). Unconstrained result endpoints permitted; declared results still validated (4085aeb).
Open: dynamic enum integration, declaration immutability and complete schema validation, class subscription lifetime/revocation, asynchronous failure observability, broadcast not implemented. Parallel actions already initiated are not cancelled. Targeted readback confirmed parameter changes; exact comparison discrepancy unexplained. Result correction exact readback verified. Runtime regression tests outstanding.

### ContractHandler.js
Responsibilities: register data consumers/fulfillers and layered contracts; validate compatibility; authenticate retrieval; shared static value validation.
Corrections: incompatible input registration throws, mandatory registration arguments and invalid tokens reject, undefined-token bypass closed, class storage Map corrected (88b9b7f).
Open: class fulfillment retrieval/lifetime not established, legacy registration method remains, validation mutates fulfillment, output registration compatibility and dynamic binding/callback result validation need review. Exact source readback verified; runtime tests outstanding.

### DataResolver.js
Responsibilities: resolve declared model attributes in ordered chains, derive across layers, retrieve output fulfillment.
Corrections: validate resolved values and defaults using ContractHandler, reject unknown methods and circular derivation, explicitly reject invalid binding, await modifiers (a9d477c).
Open: callback fulfillment semantics and dynamic enum integration, model declaration consistency across existing consumers, output validation and default naming consistency. Undefined permits fallback; invalidity does not. Exact source readback verified; runtime tests outstanding.

### RuntimeConstraints.js
Responsibilities: immutable recursive settings merge, declared setting retrieval, static/dynamic enum resolution and explicit validation. Workspace uses mergeSettings; IC/Orchestrator expose layer-specific setting and enum access.
Open: automatic dynamic enum enforcement across contract paths, validation/immutability of setting defaults, settings precedence and lifecycle review with Workspace. No confirmed high-priority defect in isolated helper inspection. No changes made. Runtime tests outstanding.

## Review 03 — Behavioral execution

### StateMachine.js
Responsibilities: instance/layer-local state, token-protected action admission, guards, intermediate/target transitions, revision protection, duplicate-action exclusion, state priority and execution outcomes.
Corrections: mandatory constructor arguments and default state validation, stale guard rejection, awaited execution, notifications on actual state changes with isolated observer failures (2dbda56); validated frozen rule snapshots (02fb0a9); default IC/Orchestrator activation corrected (cdef1f4, a14c16a).
Verification: user reported successful demo smoke tests including Pizza Factory and successful eleven-test regression suite (63abb03). This is a regression baseline, not exhaustive proof.
Open: asynchronous observer ordering in presentation integration, legacy async argument, explicit failure transitions (REQ-004), full application declaration coverage and structured failure diagnostics.

## Review 04 — Architectural components

### Orchestrator.js
Responsibilities: headless workflow coordination, API access, owned component creation, layered contracts and behavioral actions, presentation claims.
Corrections: debug mode no longer suppresses output fulfillment; mandatory IC factory arguments and presentation claims validated; claims copied rather than mutated (2842ce6). Local instance registry removed in favor of synchronous owner-scoped registry lookup (63e4312). Output contract retrieval preserves requested layer (0d6fe3a). Owner input fulfillment registered before IC initialization (0fdf701, c60c892).
Open: legacy data cache and obsolete methods, remaining factory type/error paths, presentation target validation and Workspace policy integration, destruction and contract cleanup.

### InteractionComponent.js
Responsibilities: deterministic local interaction, layered data and intent contracts, state machines, declarative UI composition and targeted refresh. Structural parentage is distinct from ownership.
Corrections: debug mode no longer suppresses fulfillment; mandatory creation arguments, duplicate IDs and named structural parents checked; output fulfillment resolved once (d8bb8e4). Class recursion prohibition removed in favor of actual instance-cycle protection (dd7e796, d207897, 9ad7bad). Local instance maps replaced with owner/layer/domain-scoped registry lookup (0006a3c). Owner input fulfillment registered before onInitialize (3ee21c6, c60c892, 6842cab).
Open: concurrent creation reservation, dynamic UI definition/version consistency, cleanup of registrations and subscriptions, initialization-time subscription availability, redundant dispatch branches.

### Workspace.js
Responsibilities: structural slots, contextual settings, serialized presentation requests and deterministic policy resolution, native modal lifecycle.
Corrections: neutral modal styling and independent modal visibility (9e4b2b7, 777543a); isolated slot configuration, explicit ownership validation and removal of invented root settings (5496199); independent reveal option, default OnComplete, Progressive opt-in, modal completion mandatory; pending shell opacity/inert protection and legacy docking removal (dbd25b4, a260bbf, bda00f1, 0d497e1).
Verification: user reported successful smoke test after reveal implementation. Open: transparent preparation still occupies layout space; failure isolation hides but does not destroy/park partial shells; multi-claim atomicity, resolution/reveal failure handling, hidden priority evaluation, Invisible policy (REQ-008), external consumer migration and dedicated tests.

### API.js
Responsibilities: declared service invocation, external request construction, argument validation, response parsing/transformation and outbound intent sequences; no business workflow state machine.
Corrections: shared ContractHandler validation for service arguments and optional singular result declaration, including transformed results; integer compatibility retained; malformed inputArgs rejected; error rule failure logged without replacing original request exception (c4f9af0).
Open: definition snapshot/validation consistency, malformed declaration validation, structured GET/HEAD serialization, unused getData/registerService capabilities, technical recovery (REQ-006), response-rule side effects before result validation, dedicated tests and external consumer migration. Exact source readback verified; runtime tests pending.

### Cross-component runtime identity consolidation
ModuleRegistry is authoritative for instance identity, immutable owner, class/domain and layer. Runtime IDs are distinct from developer-local IDs. Uniqueness is owner + layer + domain + local ID; unqualified ambiguous lookup rejects. Gate provides restricted synchronous owner-scoped lookup (303f9d4, ad46b9d, 1b5f520, d5697e4, 314b86a, e4d9511, 92505eb). Owner retains strong child references while live metadata uses weak references (9cbf799). Legacy registry removed (f6aa90f). Actual ownership and structural cycles reject; recursive class composition is allowed.
Open: preconstruction reservation, coordinated descendant cleanup, initial structural parent validation, external consumer migration and dedicated regression tests.

### Materialization protection
Kuinu coalesces materialization requests by instance identity using a WeakMap of promises, including Workspace slot initialization (a4ee83e). Concurrent requests await the same operation; completed requests reuse success; failed requests retain and propagate the original rejection. No implicit retry or rollback. A non-Materialized final state rejects. Current scope is one attempt per instance lifetime; explicit dematerialization/rematerialization, reentrant dependency cycles and dedicated concurrency/failure tests remain open. Source readback verified; runtime verification pending.

### Integration verification
User reported all tested demo flows working after registry consolidation, initialization ordering, strict resolved-type corrections and missing state declarations (through c206409). This includes visible Pizza Factory oven and successful subsequent smoke test. StateMachine diagnostics now identify instance, layer and invalid transition targets (51170fc). Direct transitions without an intermediate state supported (e8e3999); additional tests added (bb159c6), not yet reported executed. SidebarIC remains a shell with placeholder refresh behavior in inspected source; full navigation functionality not established. Smoke testing does not establish complete framework conformance.

## Cross-cutting review decisions

Invalid infrastructure construction and unavailable mandatory capabilities should throw; unauthorized capability access must explicitly reject; optional absence must be documented; application outcomes use standard protocol responses. Confirmed high-priority defects should be corrected during review when intended behavior is agreed. Suspected defects require investigation. New architecture and substantial refactoring require separate alignment. Preserve original failures during cleanup.

## Remaining review groups

- Architectural components: reviewed; follow-up findings remain open.
- Rendering/composition: FabElement, BasicInteractionComponent, Collection, PresentationResolver.
- Widgets: BasicWidgets, NavigationInteractionComponent, NavItem, NavFafa.

Reviews 01–04 documented; outstanding findings above remain open. Remaining components have not yet received this component-level review. No claim of complete runtime conformance or release readiness.

## Review 05 — FabElement (partial)

Corrected asynchronous visibility, content refresh, dynamic display, missing shell failure, breakpoint mutation and lifecycle Gate return/parameters (99be418). Exclusive style resolution rejects ambiguous matches; style values resolve before synchronous reconciliation; refresh operations serialized (7e8b831). Source readback verified; browser regression remains pending.

Consumer audit (previous review): static inspection of core, widgets and demo declarations found no overlapping conditions. Six missing unconditional `when: {}` declarations were corrected in PizzaSelector.js (3cc164d), ComponentsPageIC.js (2d9ce52, 1e4c0a6) and landing PizzaOven.js (b35d052); prior review reported committed source readback. Not exhaustive runtime validation; external Kindergruppe consumers were excluded.

Agreed lifecycle: Created → Materializing → Materialized; Materialized → Refreshing → Materialized on successful refresh. Materialization is once per instance; refresh preserves the existing DOM shell. Implemented in 8214eb87: owner and breakpoint refresh route through the state machine inside the existing queue; initial attribute/style application remains separate from lifecycle refresh; renderContent remains a separate queued action returning to Materialized. Source readback verified, runtime tests pending. Legacy lifecycle declarations remain. FabElement-local refreshFailed transition restores Materialized after a failed queued refresh or renderContent and rethrows the original error (120446c1). This is lifecycle recovery, not DOM rollback; shared StateMachine semantics remain unchanged. Added tests/FabElement.test.mjs (5a923294) covering serialization, shell preservation, original error propagation, queue recovery and obsolete style removal using a simulated DOM and actual Gate/StateMachine. Committed source verified; local regression execution confirmed on 2026-12-11: 18 passed, 0 failed, 0 skipped (61.105334 ms), after test fixture Gate handshake correction 312ef6d8. Browser, owner and breakpoint integration coverage remains outstanding.

Confirmed source observations: missing when is silently skipped; disableSelect previously applied prevention styles without removal when false; corrected in 94dc9d40 by integrating the resolved prevention overrides into the existing style reconciliation map. Disabling restores declared selection styles or removes obsolete overrides. Two regression tests added in 308af1d9; source verified and both passed in the 18-test local regression run. Verify intended behavior of NavItem mobile styles and NavigationInteractionComponent hovered screen styles; verify presentation reveal synchronization with queued style reconciliation. These observations are not corrected by the lifecycle commit.

Before major regression: verify lifecycle callers and behavior, presentation visibility and browser regression; automated deterministic styling/refresh/selection tests passed. Selection-style cleanup implemented. Deferred until after regression: destruction/dematerialization and registry, Messenger, contract, responsive and DOM cleanup; review destruction together with Collection identity reconciliation and incremental rendering. Temporary geometry preservation and nonessential legacy parameter cleanup are also deferred.

## Review 06 — Presentation & Workspace (implementation and automated checkpoint complete)

PresentationResolver precedence and hidden-claim semantics documented (71bc0925). Hidden claims excluded before priority evaluation (3b86caca). Seven dedicated resolver tests added (70626301). User reported all 25 automated tests passing locally (59.050833 ms), following successful browser smoke testing of the preceding FabElement changes. Open: presentation reveal synchronization, resolution failure handling, modal capacity, asynchronous priority notifications and multi-claim semantics. No Workspace changes in this step.

### Presentation reveal synchronization

FabElement serializes pending/reveal changes through its refresh queue. Reveal retains opacity/inert protection throughout asynchronous style resolution and removes protection during synchronous style application (850f188b). Failed asynchronous resolution preserves pending protection and propagates the original error; retry is supported. Two dedicated tests added (2d00d556). User confirmed all 27 automated tests passing locally, zero failures or skips, 58.844334 ms. Browser integration, synchronous DOM application failures, Workspace record recovery, native modal activation and multi-claim transactionality remain outside this verification.

### Workspace presentation failure recovery

Workspace computes all slot resolutions before DOM movement. Failed present resolution or reveal restores the previous record or removes the new record, attempts isolation and parking of newly admitted entities, and attempts resolution of remaining claims; original errors propagate and recovery errors are logged separately (4737e635). Recovery is best effort, not a DOM transaction or destruction mechanism. Existing record restoration does not guarantee restoration of all DOM effects. Show/hide/withdraw failure recovery, final batch resolution, multi-claim semantics, modal capacity and asynchronous priority notifications remain open. Source readback verified; dedicated runtime regression pending.

### Per-claim presentation action recovery

Show/hide use replacement records rather than mutating prior records; withdraw, show and hide resolve immediately and restore the prior record on failure, attempting reconciliation while preserving the original error. Removed redundant final batch resolution. Claims execute sequentially with per-claim recovery, not batch rollback (3d972298). Dedicated Workspace runtime tests pending; DOM recovery and original map insertion order after failed withdrawal are not guaranteed.

### Configurable slot capacity

Workspace slots may declare capacity as a positive safe integer or Infinity. Omitted capacity defaults to one for native modal slots and Infinity for regular slots. Capacity limits admission in precedence order independently of Replace/Coexist; excess claims remain parked and eligible for later resolution. Structural order is not determined by priority.
Implemented in resolver af7244d6 and Workspace 07b816d7; four resolver tests added e3f182a9. Source readback verified; local execution confirmed by user: 31 tests passed, zero failures or skips, 62.655458 ms. Native dialog activation timing, focus behavior, Workspace integration and asynchronous priority notifications remain open.

### Native modal readiness and activation

Workspace awaits modal reveal before inserting the incoming presentation record and resolving admission (6401a829). Regular slot reveal order unchanged. FabElement removes hidden/display protection before showModal and closes before hiding; existing open dialogs are retained (967abfb8). Source readback verified. Native browser focus restoration, replacement while a dialog is already open, transient incoming shell visibility between reveal and placement, Escape/cancel behavior and Workspace integration remain unverified. No new automated tests executed.

### Asynchronous presentation priority notifications

Orchestrator tracks target Workspaces before submitting claims, including requests that partially succeed. Priority refresh notifications fan out independently with per-Workspace error logging (304ccc87). StateMachine notifications remain non-blocking; Workspace queues serialize local resolution and evaluate live priorities. Failed requests may leave tracked Workspaces without claims; tracking cleanup belongs to lifecycle/destruction review. No notification coalescing introduced. Source readback verified; dedicated integration tests pending.

### Workspace regression checkpoint

Five Workspace integration tests added in f61a83ae, with reciprocal Gate fixture handshake corrected in 759f0f34. User confirmed local execution on 2026-12-11: 36 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo; 63.516042 ms. Workspace, Gate and PresentationResolver are real implementations; FabElement base and runtime services are simulated. Native DOM/focus behavior and Orchestrator notification fan-out remain unverified by this suite. Documentation consolidated in PROTOCOL.md §8 and RUNTIME.md §7. Earlier open items in this review are historical checkpoints, superseded by subsequent entries where implemented. Remaining: browser regression (native focus, Escape/cancel, transient replacement visibility), dedicated Orchestrator notification fan-out verification, best-effort recovery limitations and deferred lifecycle cleanup. Review 06 is not fully browser-verified.

## Review 07 — Framework lifecycle and destruction (implementation checkpoint; verification pending)

Architecture: lifecycle independent of application state machines; immutable owner authorization; immediate admission closure and acceptance separate from completion; cooperative execution settlement; subtree-wide structural preparation before descendant-first resource release. Hide/withdraw are presentation operations; reusable dematerialization deferred.

Implemented: InstanceLifecycle registration, ancestor guards, execution tracking, failure status and nonblocking destruction admission; registry ownership snapshots and terminal removal; Gate invocation/handshake guards and connection revocation; Messenger dispatch tracking; StateMachine execution tracking; ContractHandler callable fulfillment wrappers and cleanup; FabElement event/responsive tracking, listener abort and shell release; Workspace reverse presentation tracking, disposal preparation and lifecycle eligibility filtering. Registration rollback marks InitializationFailed. Relevant commits: 43cda1a0 (admission/status), c7b012e0 / 3cb21f35 / 1f228324 / 99aae513 (presentation eligibility and fixture), a77cc24c / bf701423 (subtree preparation), 6990543c (runtime coordination and movement checks), c150df68 / b4117949 (owner-facing Orchestrator interface).

Current interface: Orchestrator layer destroyOwnedInstance(entity) and destructionStatus(entity); IC runtime capabilities connected but no application-facing helper. Destruction is enabled for Orchestrators, not runtime-verified. Source readback verified for commits. No new lifecycle regression suite has been executed. Last confirmed automated baseline remains Review 06: 36 passing tests, zero failures/skips, before lifecycle changes.

Known verification concerns: overlapping independent destruction operations do not share a preparation barrier; eligibility can change during asynchronous resolution; independent Workspace destruction leaves sibling-owned slots; arbitrary external structural children, detached promises/timers and asynchronous state observers are not comprehensively tracked; contract reverse-index retention and Gate strong connection references need review; partial cleanup failure is terminal and may leave resources. These are not verified guarantees. No forced cancellation or rollback. Sequential cleanup stops on failure, unlike the earlier parallel sibling implementation.

Frozen remaining scope: prepare lifecycle tests and run final regression locally; correct demonstrated defects and consolidate documentation. Other improvements remain backlog unless they demonstrably compromise correctness. Collection reconciliation and backend protocol review remain separate review groups.

### Review 07 — Automated regression checkpoint

2026-12-11: local Mac Studio execution of `node --test tests/*.test.mjs` reported 44 tests passed, zero failures, cancellations, skips or todos, duration 62.632291 ms. Includes eight InstanceLifecycle tests introduced in 4caa6fc and the existing 36-test suite. This supersedes the previous automated baseline; full runtime destruction integration and native browser verification remain outstanding.

## Review 08 — Collection reconciliation (source checkpoint)

Ordinary IC helpers destroyOwnedInstance and destructionStatus are exposed (82134ee). Generic removeUIcomponent and reorderOwnedChildren use owner-authorized runtime operations (3b3afaa, a441b0d, 7e524f9). Collection reconciles stable IDs on repeated render, preserves retained instances, requests destruction for removed IDs and reorders materialized children (6813ce0). IDs normalize to strings for registry identity; original IDs scope bindings/callbacks. Duplicate/reserved IDs reject before mutation. Reintroduced IDs wait for terminal destruction; failures propagate without transaction rollback. Five isolated Collection tests added (aaf8def); not executed yet. Expected suite total 49; last confirmed baseline 44. Actual IC render/materialization ordering, refresh of retained items, asynchronous removal and native DOM ordering remain integration verification concerns.

Review 08 automated checkpoint: user executed `node --test tests/*.test.mjs` on Mac Studio; 49 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo; duration 75.442667 ms. Review 08 source and isolated automated checkpoint complete. Full runtime/browser integration remains deferred to final regression.


## Review 09 — Backend consolidation checkpoint
Source changes: environment example TCP loopback (0c86089), optional parameters with explicit defaults (a664ffd, 03e6cd0), HTTP failures remain failures after response rules (05e07f1), policy error body (0508e22, 5c170ff). Isolated PHP dispatch checks added (01c681e); not yet executed. Run `php tests/Backend.test.php`. Existing frontend consumer compatibility, HTTP integration, and database regression remain unverified. Review 10 includes final integration regression.

Review 09 automated checkpoint: user executed PHP backend checks (7/7 passed) and JavaScript regression (49/49 passed, zero failed/cancelled/skipped/todo, 67.218125 ms). Review 09 source and isolated automated verification complete. Full frontend API consumer compatibility, HTTP/database integration and browser regression remain pending in Review 10.

## Orchestrator educational demonstration — issue #11 (2026-12-12)

A multi-InteractionComponent demonstration now lives in `public/domains/demo/frameworkComponents/interactionComponents/`. `OrchestratorExampleIC` owns `BakeryWorkflowIC`, which owns `OrderProcessingIC`, which owns four sibling ICs: `OrdersAPIIC`, `OrdersIC`, `PizzaProductionIC`, and `PizzaConsumerIC`. All are actual runtime IC types registered in the domain model. They **simulate** the business responsibilities of an API and orchestration roles; no real API or Orchestrator instance is instantiated within an IC. The owner coordinates requests over declared intents, while children own local UI, orders, production and consumption. Source examples and protocol inspector choices reside in `DocumentationPageIC` and `exampleSources.js`.

Automated verification at commit `97eb34b1ce9b73fca8df1f36494c1cc13c5682c3`: [GitHub Actions push run 49000813929](https://github.com/TheFab42/kuinu/actions/runs/49000813929) completed successfully; 30 KPA tests passed; full analysis exited 0 with 411 compatible, 0 incompatible, 14 indeterminate findings. Six source-level tests and one fake-clock, mocked-transport test exercising the actual IC action definitions passed. Baseline commit `95854bedd5564a11078558f0f0a481077d9791e3` had 396 compatible, 0 incompatible, 13 indeterminate (run 48999119481). The additional indeterminate is an unproven static type of the dynamic `orders` value fulfilled from an in-place-mutated array; inspected source and targeted tests constrain it, but KPA does not prove the array's runtime type.

No browser smoke test, real runtime transport integration test or deployment was executed in this session. Do not infer actual visual rendering, lifecycle cleanup behavior, or other nine demos' regression status from these isolated checks. Acceptance and remaining verification are recorded in [issue #11](https://github.com/TheFab42/kuinu/issues/11).


## Orchestrator educational demo — acceptance presentation refinement (2026-12-12)

On `feature/protocol-analyzer`, issue #11's accepted follow-up changes use actual structural nesting to display `OrderProcessingIC` within the `BakeryWorkflowIC` enclosing panel and the ordered `OrdersAPIIC`, `OrdersIC`, `PizzaProductionIC`, `PizzaConsumerIC` children within the `OrderProcessingIC` panel. Child visibility is unconditional across Closed/Open/Reset states. Responsive grid remains four/two/one columns for screen/laptop/mobile. Component ownership, protocol contracts, subscriptions, state machines and timers are unchanged. The exampleSources.js inspector snapshots reflect executable source. This is source-level implementation documentation, not browser acceptance evidence; final KPA and runtime test evidence must be linked in issue #11.


## Orchestrator educational demo — repeated order retrieval refinements (2026-12-12)

OrdersAPIIC now generates a random batch of 1–4 pizza orders per getOrders request with independent pizza-type draws, unique IDs until reset, and escaped formatted JSON of the latest actual array result. OrderProcessingIC appends validated orders in place, enables Check orders in Closed/Open and during production, and permits repeatable Display orders for newly fetched batches regardless of bakery state. OrdersIC resolves its declared input data model, merges unseen IDs without replacing selected or completed entries, and keeps selection unavailable while production runs or the bakery is closed. Reset clears order IDs, the API response, pending display, counters and timers. On desktop, the four columns use 1:1:2:2 proportional widths; responsive two/one-column breakpoints remain. Order buttons use compact padding, without hollow-circle markers; production shows Create/Bake/Report stage boxes, dark/white bold when active and light grey/black normal when inactive. Source snapshots are updated alongside runtime classes.

This is implementation documentation rather than browser proof. Exact-commit KPA, targeted test evidence and acceptance limitations belong to issue #11.

The shared educational demo shell renders current states as dark grey, bold white 12px labels with action-sized padding; state machines and production stage strip are unchanged.

Educational orchestrator demo: consumer GIFs use module-relative URLs (matching HungryKuinu); shared action buttons distinguish enabled medium green (#718900), bold white text from disabled light grey, regular dark grey text. Browser verification pending.

Production demo refinement: Create and QA check each run for two seconds; Bake runs for 1333ms; pizzaProduced is emitted only after QA completes. API JSON uses 12px text. Existing contracts unchanged; browser verification pending.
