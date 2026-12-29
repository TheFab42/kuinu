# Kuinu — Implementation Patterns

Companion to ARCHITECTURE.md, PROTOCOL.md, RUNTIME.md and CODING_GUIDELINES.md. These patterns are recommended recipes, not additional mandatory protocol rules. Source references are relative to repository root. Source-inspected means the referenced declarations were inspected, not that the complete application was runtime-tested. Proposed patterns are not supported APIs.

## IP-01 — Self-contained InteractionComponent

**Status:** Existing source pattern; runtime verification outstanding.

**Use case:** A coherent interaction with known constituent elements, such as a selector controlling a chart, or navigation between static documentation subpages.

**Responsibility and structure:** The parent IC owns its declaratively composed children and local selection. Children own their individual interaction behavior. The parent does not become a frontend application orchestrator.

    ComponentsPageIC
      ├─ SidebarIC
      └─ Declared documentation subpages

**Protocol and implementation:** Declare children in UIdefinition, fulfill their input contracts, subscribe to their intents, map incoming behavior to state-machine actions, and keep selection authoritative in the parent. Supply read-only selection bindings to consumers. Refresh affected sections and use conditional visibility instead of dynamically presenting new components for each static selection.

**Reference:** [ComponentsPageIC.js](../public/domains/demo/frameworkComponents/interactionComponents/ComponentsPageIC.js). Its innerShell uses responsive grid styles; sidebar receives headers/items as values and selectedItemId as a binding, with an explicit refreshSelection subscription including source and target layers.

**Avoid:** Dedicated Orchestrators for trivial local interaction; direct DOM manipulation of children; duplicate authoritative selection; using Workspace presentation for every static tab switch.

## IP-02 — Orchestrator-driven workflow and independent ICs

**Status:** Existing source pattern; complete flow not runtime-verified in this audit.

**Use case:** Application flow, dynamic component selection, external data or business decisions determine what is presented.

    EntryOrchestrator (owner)
      ├─ EntryWorkspace (presentation)
      ├─ NavigationInteractionComponent
      ├─ Documentation ICs
      └─ Demo Orchestrators

**Responsibility:** Orchestrator owns business flow, instantiation, input fulfillment and presentation requests. Workspace resolves presentation. ICs own their internal behavior and representation.

**Protocol and implementation:** Register classes in the Domain Model. Declare inbound/outbound intents and map incoming intents to state-machine actions. Instantiate owned components with their required fulfillment and subscriptions. Create the Workspace with named slots. Request presentation of owned components into appropriate slots. Use supported Replace/Coexist policies; state priority is separate. Invisible is a future capability (REQ-008), not currently accepted by the request handler.

**Reference:** [EntryOrchestrator.js](../public/domains/demo/orchestrators/EntryOrchestrator.js), especially activate/start/navigate. For business coordination and independent IC behavior see [SupplierOrchestrator.js](../public/domains/demo/pizzaFactory/orchestrators/SupplierOrchestrator.js) and [Bakery.js](../public/domains/demo/pizzaFactory/interactionComponents/Bakery.js).

**Avoid:** Orchestrator micromanaging child UI; IC selecting business workflows or directly accessing external APIs; confusing presentation with ownership.

## IP-03 — Collection composition and direct subscriptions

**Status:** Source-verified pattern; see worked example in PROTOCOL.md.

**Use case:** Repeated data-driven child elements, with communication between an ancestor and item instances.

    EntryOrchestrator
      └─ NavigationInteractionComponent
           └─ Collection
                └─ NavItem instances

Ownership follows the tree. Communication does not need to follow each intermediate edge.

**Protocol and implementation:** Navigation declares direct class subscriptions to NavItem for activate/inactivate, and NavItem to Navigation for itemClick. Collection receives className and idField and creates items. NavItem addresses the Navigation ancestor. Navigation handles itemClick, coordinates selection and emits a new event to EntryOrchestrator. Collection has empty intent contracts; it does not forward these messages. Repeated render reconciles IDs using ordinary IC child registration, removal and ordering helpers. Retained instances preserve identity; removed IDs cannot be reused until destruction completes. Runtime integration remains to be verified. Authorization and contract compatibility still apply.

**Reference:** [NavigationInteractionComponent.js](../public/kuinuCore/kuinuWidgets/navigation/NavigationInteractionComponent.js), [Collection.js](../public/kuinuCore/Collection.js), [EntryOrchestrator.js](../public/domains/demo/orchestrators/EntryOrchestrator.js). PROTOCOL.md contains the detailed source-derived communication example.

**Avoid:** Introducing a separate proxy abstraction, transferring ownership for communication, or assuming a structural intermediary grants authority.

## IP-04 — Layout IC and structural accommodation

**Status:** Proposed; REQ-002. No executable implementation example yet.

**Use case:** An Orchestrator owns several independently addressable ICs and needs lightweight responsive structural arrangement without a full Workspace presentation-policy mechanism.

    Orchestrator
      ├─ Layout IC
      ├─ IC A
      ├─ IC B
      └─ IC C

The Orchestrator owns all four instances. The Layout IC structurally accommodates A/B/C in named layout positions. Structural parentage is distinct from ownership and communication.

**Intended setup:** Declare the layout's grid and responsive regions; Orchestrator instantiates independent ICs, fulfills their contracts and requests structural accommodation in those regions. Direct authorized subscriptions connect participants. Layout IC does not acquire business authority or Workspace policy responsibilities.

**Current alternative:** Use IP-02 where independent Orchestrator-owned components need dynamic presentation; use IP-01 where the containing IC genuinely owns a coherent local interaction.

**Open:** Exact accommodation API, layout references, lifecycle, subscription scope and responsive behavior. See REQUIREMENTS.md REQ-002. Do not invent executable syntax or claim support.

## IP-05 — Responsive UI construction

**Status:** Existing source pattern; example below is an excerpt, not a complete standalone IC.

**Use case:** Maintainable responsive ICs whose appearance can be changed locally.

    Outer shell (framework managed)
      └─ innerShell (responsive grid)
           ├─ header section
           ├─ controls section
           └─ content section
                └─ declarative elements / collections

**Implementation:** The outer shell is the framework presentation boundary. Declare an inner shell parented to the IC itself. Important: current JavaScript source uses the expression parent: this, not the string "this". Give it a grid appropriate to the layout, with explicit breakpoint styles. Declare named sections under innerShell; assign their grid positions and responsive internal grid/flex styles. Declare UI elements within their sections. Keep styles near the elements they configure.

Excerpt adapted from ComponentsPageIC.js (screen and mobile entries shown; actual source also declares laptop):

```javascript
innerShell: {
    parent: this,
    className: "BasicInteractionComponent",
    style: [
        {
            when: {breakpoint: "screen"},
            style: {
                display: "grid",
                gridTemplateColumns: "240px minmax(0, 1fr)",
                alignItems: "start",
                gap: "24px",
                padding: "24px",
                width: "100%",
                boxSizing: "border-box"
            }
        },
        {
            when: {breakpoint: "mobile"},
            style: {
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                alignItems: "start",
                gap: "12px",
                padding: "8px",
                width: "100%",
                boxSizing: "border-box"
            }
        }
    ]
}
```

Use parent: "innerShell" for elements in that declared container. Explicit parentLayer may select a parent in another layer. Use collections for repeated data-driven elements; refresh affected existing elements instead of unnecessarily recreating them. Dynamic element creation is legitimate when explicitly necessary, not the default. Small widgets may use simpler structures and flexbox.

**Reference:** [ComponentsPageIC.js](../public/domains/demo/frameworkComponents/interactionComponents/ComponentsPageIC.js), [Bakery.js](../public/domains/demo/pizzaFactory/interactionComponents/Bakery.js). See CG-06/07/09/15.

**Avoid:** Global document queries for layout, cross-component DOM mutation, scattering one element's style across unrelated helpers, arbitrary on-the-fly construction.

## IP-06 — External module encapsulation

**Status:** Recommended integration design; no concrete third-party adapter verified in this audit.

**Use case:** Integrate an existing chart, editor, map or rendering library without distributing its API across the application.

    Orchestrator / other IC / authorized agent
      ↕ declared Kuinu capabilities
    Adapter IC
      └─ private external module

**Implementation approach:** Declare the adapter's semantic purpose, input/output contracts, intents and permitted behavior. Initialize the external module within the IC's own rendering scope. Translate module events into appropriate declared behavior and intents; translate declared actions and resolved information into private library calls. Manage library resources within the component lifecycle. Expose technology-independent results where practical. Keep other components unaware of the underlying module.

External services belong behind APIs; computational libraries may be private dependencies of the appropriate role. An adapter is not an exemption from the IC's API restriction.

**Avoid:** External global event buses, shared application state, direct library handles passed across boundaries, external callbacks as undeclared behavioral channels. See CG-04/10.

## IP-07 — Architecture-first, skeleton-first development

**Status:** Agreed contribution workflow; no complete skeleton-only reference implementation verified yet.

**Use case:** Build a substantial multi-component feature with human or AI contributors.

1. Agree on composition and ownership tree, structural/presentation relationships, responsibilities and main flow.
2. Define the actual protocol skeleton as one coherent implementation package: domain registrations, classes/layers, data contracts and fulfillment, intent contracts, subscriptions, mappings, state machines and presentation.
3. Use identifiable visual placeholders and test buttons that exercise the real protocol. Expose state and execution responses for diagnosis. Clearly identify simulated business behavior.
4. Verify the chain before adding detailed implementation: registration, input/output compatibility, types/enums, source/target layers, authorization, subscriptions, action mapping, transitions, slots, parent references and result consumption (CG-13).
5. Run the main flow where tooling permits, including rejected actions and failure cases. Report actual tests versus static inspection.
6. Replace placeholders with private business/interaction implementation and detailed visualization; refine responsive behavior and regression tests.

**Example design:** OrderOrchestrator owns SelectorIC, BakeryIC and ConsumerIC. Selector emits an agreed selection intent; Orchestrator maps it to an order action and requests permitted Bakery behavior; Bakery and Consumer participate through declared contracts. Agree exact payload names/types and state transitions before implementing. This is a design sketch, not a claim that those exact classes or contracts exist.

The skeleton is the application architecture, not disposable scaffolding. Avoid repeated approval requests for individual files after scope is agreed; pause for genuine architectural ambiguity or blockers. Do not substitute a plan for execution. See CG-13/14 and future AGENTS.md.

## IP-08 — Owner-authorized destruction

**Status:** Implemented Orchestrator and IC interfaces; isolated lifecycle tests passed; full runtime verification pending.

Use destruction when an owned instance must permanently cease to exist, not to switch visibility or temporarily withdraw a presentation. Retain its reference, request destruction through the Orchestrator layer helper destroyOwnedInstance(entity), and inspect destructionStatus(entity) separately. Acceptance is not completion. Do not block an admitted action waiting for its own dependent cleanup. Application state machines do not declare destruction states. Do not manually unregister or remove another component's shell.

**Reference:** [InstanceLifecycle.js](../public/kuinuCore/InstanceLifecycle.js), [Kuinu.js](../public/kuinuCore/Kuinu.js), [Orchestrator.js](../public/kuinuCore/Orchestrator.js). See RUNTIME.md section 9 and CURRENT_STATE.md Review 07 for limitations.

## Maintenance

When a pattern changes, verify its actual source and update status. Prefer links to maintained implementations rather than duplicating complete classes. Proposed capabilities must remain explicitly distinguished from supported runtime behavior. The initial catalog is source-inspected where indicated, not a completed runtime conformance audit.

## IP-09 — Explicit declared class ownership and runtime ownership

**Status:** Implemented source pattern (REQ-001 #2); browser acceptance is separate.

**Use case:** View the intended ownership hierarchy of registered component classes before their children have been instantiated. A page orchestrator creates a page lazily; a reusable IC appears in more than one class-specific ownership path.

**Protocol and implementation:** Add a plain static declaration such as `ownership: {children: ["kuinu.demo.PizzaFactoryPage", "kuinu.demo.SupplierOrchestrator"]}` on the class responsible for creation. List actual registered qualified identities, never inferred class names, rendering relationships or domain containment. The Module Registry checks references at bootstrap and exposes only `declaredOwns` class edges via caller-bound `discovery.structure`. `owns` edges represent actually instantiated children and do not depend on declared class relationships.

**Visualization:** The Ownership Tree uses the authorized projection, preserving separate paths for reused classes, 48px cards and recursive class-path termination; a component selected under more than one path still resolves to its single authorized class identity. Bounded displays are marked incomplete.

**References:** [EntryOrchestrator](../public/domains/demo/orchestrators/EntryOrchestrator.js), [ModuleRegistry](../public/kuinuCore/ModuleRegistry.js), [declared ownership layout](../public/domains/demo/runtimeExplorer/declaredOwnershipLayout.js), [regressions](../tests/DeclaredOwnership.test.mjs).

**Avoid:** Inferring ownership from runtime activation, passing raw registry declarations into the UI, interpreting a class declaration as a runtime instance or treating a cross-domain declaration as authorization.


## IP — Caller-authorized domain visualization

**Status:** Domain Model perspective implemented; browser acceptance pending.

Use the existing registry-bound `Orchestrator.discoverDomainModel({limit})`, not a copied domain-model JSON tree, raw registry snapshot, or independent policy interpreter. Compose the returned authenticated data through `buildDomainModelProjection` and `buildDomainTreeLayout`; the Explorer controller routes projections to `RuntimeGraphIC`. `domainContains` and `domainMember` are structural domain relationships only. Render directional `receiveIntents` or `instantiate` permissions separately; do not imply that an allowed class pair is subscribed, compatible for any particular intent, or communicating. Preserve registered empty authorized domains across Declared and Live modes, while keeping the instance population mode-specific.

**Reference:** `public/kuinuCore/ModuleRegistry.js`, `public/domains/demo/runtimeExplorer/authorizedProjection.js`, `public/domains/demo/runtimeExplorer/domainModelLayout.js`, `public/domains/demo/runtimeExplorer/interactionComponents/RuntimeGraphIC.js`, and `tests/DomainModelProjection.test.mjs`.

## IP-10 — Choose the lowest sufficient level of composition

**Status:** Approved recommended design pattern; Layout IC integration must be reconciled with supported runtime contracts and verified for the specific feature.

**Use case:** Select the least complex architectural mechanism for visual composition, coordinated interaction and independently managed presentation.

1. **Ordinary IC composition:** The parent IC composes child ICs in a grid using FabElements, internal presentation properties and conditional stylesets to place, move, show or hide them. Use for cohesive deterministic interaction, tabs and responsive layout.
2. **Orchestrator + Layout IC:** Use a dedicated structural Layout IC and declared subcomponents with intended subscriptions to coordinate presentation information. The Orchestrator retains business responsibility and lifecycle coordination; the Layout IC fulfills structural layout, not business orchestration. Establish actual ownership, composition, bindings, subscriptions and mounting using supported contracts; a subscription alone does not mount a component or transfer ownership. Verify the concrete integration before relying on this pattern.
3. **Orchestrator + Workspace:** Use when independent presentation requests, named targets, arbitration, resolution or priority policies are required. Do not introduce a Workspace solely for grid layout or conditional visibility.

**Decision rule:** Choose the lowest sufficient level of composition. Architectural complexity follows responsibility, not visual complexity. Visual parenthood, ownership, composition and communication are distinct. Preserve authorization and established contracts; do not treat an IC as a Workspace target or invent unsupported mounting mechanisms. Hiding an IC does not deactivate, destroy or suspend it. Verify responsive layout, hidden-content accessibility, state retention and activation behavior.

**Composition sovereignty and structural transparency:** Only an IC knows its private content; external participants depend on its public contracts, not its internal decomposition. A purely structural Collection or Layout IC may explicitly expose selected children through its contract to its owner. Class subscriptions through such an exposed structural boundary are appropriate because the intermediary has no business responsibility. Local layout states and responsive behavior are permitted; absence of a state machine alone does not establish transparency. Reuse the Collection precedent: class subscriptions, output contracts exposing participants, scopeContractFulfillment and instance-specific selection where supported. Do not introduce privileged component types, automatic message proxies or ownership bypasses.

**Communication authority examples (approved design, not runtime test results):**
- A owns Layout, Layout owns B and C: A may subscribe by class and directly interact with explicitly exposed B and C when Layout is purely structural.
- A directly owns D and E: A may explicitly establish a subscription between D and E, subject to domain authorization and compatible contracts.
- D and E each own private subcomponents: communication between those private subcomponents across the branches is forbidden (Gar-Nöööööd). Common ancestry, compatible contracts and domain permission do not grant authority to penetrate encapsulation.
- Distinct exposed child classes are preferred for direct class-based layout interaction. If multiple children share a class and the intended interaction requires selecting among them, prefer routing the interaction flow through the Layout IC's explicit public contract rather than introducing generic peer addressing. This is a deliberate contract abstraction, not transparent Messenger forwarding. Collection item selection remains the established scoped-contract precedent.

**Collection-specific retained-item behavior:** A purely structural collection wrapper may expose its current materialized participants as an output binding and deliberately propagate them through further structural owners. A domain-aware responsible participant uses the actual declared item intent and independently authorized subscription to request behavior on a selected, exposed live member; reference exposure does not transfer ownership, create a subscription or grant execution authority. Keep data reload, reconciliation and the retained member's behavior separate. Do not prescribe a refresh intent to arbitrary item ICs or destroy and recreate them merely to simulate refresh. See the `collectionItemExposurePattern` Academy concept for the evidence, limits and verification steps.

**Governance:** Authority to establish a subscription is distinct from the subscription itself. Preserve ownership-based encapsulation; do not remove ancestry checks or open arbitrary cross-branch subscriptions to solve a layout problem. Verify the existing runtime mechanisms and report only genuinely missing capabilities. Independent demo embedding is a separate presentation question; use a Workspace when independent presentation genuinely requires it.

**Avoid:** Wrapper Workspaces for layout alone, moving business responsibility into a Layout IC, inferring ownership or mounting from subscriptions, and conflating visibility with lifecycle.
