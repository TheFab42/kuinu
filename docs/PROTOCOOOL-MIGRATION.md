# Protocoool application migration report

Correction baseline: `feature/nadira-domain-migration` at `ac05ef9`.
Original application migration baseline: `4de29b0`.

## Scope

## Package 8 — final consolidation inventory

Package 8 reconciles the implementation baseline rather than adding a parallel
architecture. The following corrections are source-implemented:

- Messenger subscription declarations use authoritative live runtime identities.
  Withdrawal refreshes the remaining declaration contributions instead of
  clearing the unified subscription map.
- Context subscriptions require an explicitly assigned runtime context and reject
  declaration-only context claims.
- Subscription discovery receives the actual requesting participant and filters
  declarations and established relationships accordingly.
- Interaction Components consume the Workspace settings-context property through
  the protected interface. Workspace settings updates require an explicitly
  registered Orchestrator modifier; presentation authorization is independent.
- The named Entry Workspace presentation targets `kuinuRootShell`, not itself.
- Presentation `stay` preserves the oldest existing presentation deterministically.
- The Runtime Explorer has no Pizza Factory-specific outbound intents or
  capability fulfillment. It uses generic registry/Orchestrator capability
  resolution and ordinary Messenger execution.
- Fixed exposure arguments are merged by the framework and conflicting or
  unsupported agent-supplied arguments are rejected.
- ModuleRegistry accepts normalized behavioral layer sections and resolves
  common relationship identities without inventing live components.

Remaining verification limitations are recorded in `RUNTIME.md` and
`CURRENT_STATE.md`. No final version increment or integration merge is performed.

This report inventories every registered application component and concept from
`public/config/domainModel.json` and records the migration extent supported by
the current framework. Package 3 source integration is implemented; runtime
verification remains deferred.

## Executive summary

## Package 5 — subscription architecture

Package 5 establishes Messenger as the authoritative subscription engine.
Named declarative subscriptions support composition, entity and instance
targets with owned, descendants, instance and context scopes. Communication
direction is explicit and independent. Legacy composition, runtime and class
subscription APIs remain compatibility paths during migration.

Representative target declaration:

```js
subscriptions: {
    activation: {
        target: {entity: "ActiveInactiveItem"},
        scope: "descendants",
        direction: "outbound",
        intents: ["activate", "inactivate"]
    }
}
```

Automatic owner subscriptions use the same Messenger lifecycle and carry
framework-policy provenance. Established and declared relationships are
discoverable through the runtime knowledge path. Collection and Layout
components remain ordinary components; no collection-specific forwarding was
added.

- 62 component registration rows, representing 61 unique source files.
- 60 unique component files use the target common entity declaration.
- 48 target-static component files are fully migrated.
- 12 target-static component files are partially migrated because ownership is
  retained for unsupported InteractionComponent composition or mixed
  Workspace/API composition.
- Package 3 API/Workspace composition and named service boundaries are
  implemented; runtime verification remains deferred.
- 67 concepts remain blocked because current knowledge resolution expects
  legacy `relations` arrays while target concept validation accepts relation
  objects.

## Component inventory

| Domain | Registration type | Entity | Migration status | Evidence / remaining reason |
|---|---|---|---|---|
| kuinu.test | orchestrators | AuthOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage | orchestrators | EntryOrchestrator | Fully migrated | Target identity, static behavior, named Workspace/API composition and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage | interactionComponents | EntryInteractionComponent2 | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage | interactionComponents | LoadingOverlay | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.landingPage | orchestrators | LandingPageOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Composition + static + registry. |
| kuinu.webPage.landingPage | interactionComponents | ArchitecturePillar | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.landingPage | interactionComponents | LandingPage | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | ComponentsPageIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | OrchestratorExampleIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | BakeryWorkflowIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | OrderProcessingIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | OrdersAPIIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Runtime smoke + static + registry. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | OrdersIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Runtime smoke + static + registry. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | PizzaProductionIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Runtime smoke + static + registry. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | PizzaConsumerIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Runtime smoke + static + registry. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | InteractionComponentExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | WorkspaceExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | APIExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | AIAgentExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | CollectionExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | FabElementExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | WidgetsExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | DomainModelExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | KuinuProtocolExampleIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | DocumentationPageIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | SidebarIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | BigPicturePage | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.webPage.frameworkDocumentation | interactionComponents | ProtocolPage | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | orchestrators | PizzaFactoryOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Composition + static + registry. |
| kuinu.demo.pizzaFactory | orchestrators | SupplierOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | orchestrators | ConsumerOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | PizzaFactoryPage | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | Bakery | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | HungryKuinu | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | ResponseInspector | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | ComponentVisualization | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | WorkflowIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | MainWorkflowIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | InteractionCompIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.pizzaFactory | interactionComponents | ActiveInactiveItem2 | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.agent | orchestrators | AgentDemoOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Composition + static + registry. |
| kuinu.demo.agent | interactionComponents | AgentDemoPage | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.agent | interactionComponents | PromptComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.agent | interactionComponents | PizzaSelector | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.demo.agent | interactionComponents | ResultComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.agent | interactionComponents | AgentResponseComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.agent | interactionComponents | IconButton | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.agent | interactionComponents | ActiveInactiveItem | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.collections | interactionComponents | NestedComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.collections | interactionComponents | NestedCollection | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.collections | interactionComponents | DerivedComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.collections | interactionComponents | CollectionComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.collections | interactionComponents | DoubleDerivedComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.authentication | orchestrators | AuthOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.authentication | apis | TestAPI | Fully migrated | Target identity, static service contract and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.layouts | interactionComponents | LayoutComponent | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.demo.proofOfConcepts.settings | interactionComponents | SettingsDemo | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.runtimeExplorer | orchestrators | ExplorerOrchestrator | Fully migrated | Target identity, static layer behavior and named fulfillment. Composition + static + registry. |
| kuinu.runtimeExplorer | interactionComponents | ExplorerPageIC | Partial | InteractionComponent composition is unsupported; explicit UI child composition remains. Static + registry verified; runtime unverified. |
| kuinu.runtimeExplorer | interactionComponents | RuntimeGraphIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.runtimeExplorer | interactionComponents | GraphControlsIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |
| kuinu.runtimeExplorer | interactionComponents | NodeInspectorIC | Fully migrated | Target identity, static layer behavior and named fulfillment. Static + registry; runtime unverified. |

## Concept inventory

| Domain | Concept | Migration status | Remaining reason |
|---|---|---|---|
| kuinu.characters | kuinu | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | nadira | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | fau | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | whiteKuinu | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | blackKuinu | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | faubi | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters | fauGPT | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters.culture | holyOven | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters.culture | pizzaFirst | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.characters.language | fauAlgebra | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | pizza | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | pizzaVariety | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | margherita | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | diavola | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | prosciutto | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | hawaii | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | veganCompatible | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | animalDerived | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | veganDiet | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza | marinara | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaBakery | pizzaBakery | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaBakery | pizzaOven | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaBakery | dough | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaBakery | baking | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaBakery | baker | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.pizzaRestaurant | menu | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | tomato | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | flour | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | water | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | yeast | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | salt | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | oliveOil | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | basil | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | mozzarella | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | ham | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | salami | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | pineapple | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.pizza.ingredients | chili | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage | navigation | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage | website | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.landingPage | frameworkIntroduction | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.landingPage | architecturePrinciple | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | frameworkDocumentation | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | orchestration | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | orderProcessing | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | apiBoundary | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | interaction | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | workspace | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | aiAgent | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | collection | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | fabElement | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | widget | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | domainAuthorization | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | kuinuProtocol | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.webPage.frameworkDocumentation | kuinuFramework | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo | demonstrations | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo.pizzaFactory | pizzaFactory | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo.proofOfConcepts.collections | layerContracts | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo.proofOfConcepts.authentication | accessDeniedHandling | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo.proofOfConcepts.layouts | responsiveLayout | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.demo.proofOfConcepts.settings | runtimeConfiguration | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.runtimeExplorer | runtimeExploration | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.runtimeExplorer | semanticNetwork | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.runtimeExplorer | ownershipTree | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.runtimeExplorer | evidenceInspection | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.collaborators | fabian | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |
| kuinu.collaborators | chatGPT | Blocked | Current SemanticGraph consumes legacy relations arrays; target concept relations objects and stable identity replacement are not operational. |

## Remaining legacy declaration sections

- 12 target-static components retain legacy `ownership.children`:
  `ComponentsPageIC`, `OrchestratorExampleIC`,
  `BakeryWorkflowIC`, `OrderProcessingIC`, `DocumentationPageIC`,
  `PizzaFactoryPage`, `Bakery`, `WorkflowIC`, `MainWorkflowIC`,
  `AgentDemoPage`, `PizzaSelector`, and `ExplorerPageIC`.
- IC ownership remains explicit because the current `InteractionComponent`
  definition has no named composition instantiation or composition reservation.
- All 67 concepts retain legacy `relations` arrays and qualified references.
  Stable target identities are not operational in `SemanticGraph`.

## Application-level migration defects corrected

- Restored the five static binding data models removed from
  `ActiveInactiveItem` and `ActiveInactiveItem2`. The latter retains the
  original `clickRecipient: null` default.
- Restored `ArchitecturePillar`'s four binding data-model entries.
- Restored `EntryInteractionComponent2`'s private `initialAction: "instantiate"`
  transition and named fulfillment. `LayerDeclaration` rejects `interState:
  null`, so the target-static declaration omits `interState` while retaining
  the direct transition to `Instantiated`.
- Replaced dynamic private state-machine calls in
  `ActiveInactiveItem`, `ActiveInactiveItem2`, and `PizzaSelector` with
  plain static state-machine data and named action fulfillment.
- Replaced `Object.fromEntries` intent mappings in `AgentDemoPage` and
  `PizzaSelector` with plain declarative mappings.
- Migrated private `#stateMachine` behavior in `AuthOrchestrator` and
  `EntryOrchestrator` to static state-machine structure and named actions.
- Removed the unmapped `AuthOrchestrator.start` intent mapping.
- Added the missing `Activating` and `Activated` states in
  `NestedCollection` and `CollectionComponent`.
- Replaced generated numeric action names in `PizzaFactoryOrchestrator` with
  state/action names.
- Migrated operational composition in `LandingPageOrchestrator`,
  `AgentDemoOrchestrator`, and `ExplorerOrchestrator`.
- Refreshed executable example source snapshots and updated the runtime smoke
  harness to fulfill target static declarations.
- Audited every migrated component against `4de29b0`. Contract sections,
  state-machine structure, intent mappings, action/guard/modifier
  implementations, output fulfillment, composition and subscriptions were
  preserved. The only missing data-model definitions were the three
  components above. Internal `#interactionComponent.data(...)` references were
  checked against static models, including inherited `ComponentVisualization`
  layers.

## Domain authorization correction

The browser error `Registry | instantiation denied:
kuinu.demo.proofOfConcepts.layouts.LayoutComponent` was reproduced on the
pre-migration baseline and after migration. The actual requester is
`EntryInteractionComponent2`, registered in `kuinu.webPage`. The target is
`LayoutComponent`, registered in `kuinu.demo.proofOfConcepts.layouts`.
`LayoutComponent` had no `access.instantiate` policy, so the registry applied
the default `self` policy and denied the cross-domain request.

The application domain model now grants only the explicit source domains
`kuinu.webPage` and `kuinu.demo.proofOfConcepts.layouts` for
`LayoutComponent` instantiation. No global or broad policy was introduced.
The browser smoke after this correction no longer reports the authorization
error.

## Framework defects and missing capabilities

1. `LayerDeclaration.validate` requires a state machine even when the target
   declaration omits it. This contradicts the optional target layer sections.
   Default state machines were added to components that had no behavioral
   state machine.
2. `ModuleRegistry.#resolveDeclarations` accepts target-static API
   declarations and `LayerDeclaration` permits service-only API/Workspace
   layers.
3. `InteractionComponent` has no named composition instantiation or composition
   reservation. IC UI child composition remains explicit class/domain
   instantiation.
4. `Orchestrator.instantiate` resolves named Orchestrator, InteractionComponent,
   API and Workspace composition. Owner-level composition enforcement rejects
   undeclared ownership; EntryOrchestrator uses the named path for all children.
5. `EntityDeclaration.validate` accepts target concept identity and relation
   objects, but `SemanticGraph` still iterates legacy `relations` arrays and
   parses qualified references. Target concept declarations are not operational.
6. `LayerDeclaration` requires plain static behavior data. Private method calls,
   `Object.fromEntries`, and private-field state-machine factories cannot be
   represented directly in static declarations.
7. `LayerDeclaration.validate` rejects `interState: null`, although the legacy
   state machine used it to express a direct transition. The application
   declaration omits `interState`, preserving the direct transition behavior
   without changing framework core.

## Verification

### Passed

- Syntax: all 61 unique registered component source files passed
  `node --check`.
- Registry load: framework and application domain models loaded all registered
  components through `ModuleRegistry`.
- Static declarations: 60 target-static component declarations passed
  `EntityDeclaration.validate` and `LayerDeclaration.validate`.
- Fulfillment correspondence: all 60 target-static declarations passed
  `LayerDeclaration.fulfill` with their instance action, guard, and modifier
  tables.
- Composition: `PizzaFactoryOrchestrator`, `LandingPageOrchestrator`,
  `AgentDemoOrchestrator`, and `ExplorerOrchestrator` passed composition
  validation.
- Runtime smoke:
  `NODE_OPTIONS=--experimental-vm-modules node --test tests/OrchestratorDemoRuntime.test.mjs`
  passed 1 test.
- Orchestrator demo:
  `node --test tests/OrchestratorDemo.test.mjs` passed 12 tests.
- Correction regression:
  `node --test tests/ProtocooolMigration.test.mjs` passed 5 tests.
- Registry authorization:
  a registry load and `getModule` call for `EntryInteractionComponent2` to
  `LayoutComponent` completed successfully with the explicit narrow policy.
- Browser smoke (local static server):
  - Application startup and landing page.
  - Big Picture.
  - Kuinu Protocol.
  - Components.
  - Agent/Component PoC.
  - Agent/StateMachines PoC.
  - Derived Components PoC.
  - Runtime Explorer.
  - Pizza selection changed to Diavola and returned an executed protocol
    response.
  - Supplier/consumer state transitions reached Ordered, PizzaCreated,
    PizzaReady, DeliveryPending, Idle, Hungry, Eating and Idle.
  - Delivery completed with `initializeDelivery executed Result: true`, and
    consumer completion returned `eatingCompleted executed`.
- Browser console:
  the static server's intentionally triggered HTTP 401/501 POST is the
  authentication demo's expected failed HTTP request, not a migration
  execution failure. Semantic completeness warnings about missing
  `userGoal`/`guidance` are warnings, not execution failures.

### Full suite

`NODE_OPTIONS=--experimental-vm-modules node --test tests/*.test.mjs`
completed with 117 passing and 6 failing tests.

The same six failures occur on pre-migration `4de29b0`; baseline had 110
passing and 8 failing tests. The two additional baseline failures are the
Orchestrator demo source/registration assertions that the migration
correction package resolved.

Reproducible failures:

- `tests/ComponentDocumentation.test.mjs`: `CompositionDeclaration.js`
  lacks component documentation.
- `tests/DomainModelProjection.test.mjs`: imports the removed
  `public/domains/demo/runtimeExplorer/authorizedProjection.js` path.
- `tests/RuntimeExplorerLayout.test.mjs`: two stale source-regex assertions
  for centered parent layout and semantic selection.
- `tests/RuntimeExplorerWiring.test.mjs`: reads the removed
  `public/domains/frameworkComponents/interactionComponents/componentAppearance.js`
  path.
- `tests/SemanticResolver.test.mjs`: candidate resolution exposes
  `classId` and `componentType: undefined` where the test expects only identity
  fields.

The full-suite failures are independent of the application migration and are
recorded rather than bypassed.

## Recommended framework corrections

Without implementing them here:

- Make target layer state machines optional or provide a deterministic
  framework default.
- Add InteractionComponent composition reservations and named UI child
  instantiation.
- Update `SemanticGraph` to consume target concept identity and relation
  objects, with deterministic stable-reference resolution and qualified-reference
  compatibility.
- Normalize target concept relation objects and preserve reverse navigation
  subject to authorization.
- Add static data validation for dynamic private-method and private-field
  references, or reject them explicitly before registration.

## Conclusion

The application migration is complete to the extent supported by the current
framework. API and Workspace target declarations, named services and
Orchestrator composition are implemented. The remaining IC ownership and
concept migrations are precisely blocked by the listed framework capabilities
and are preserved on their existing working mechanisms.

## Package 2 — Entity Knowledge Architecture checkpoint

Source-level checkpoint: `a1949c74`, with resolver correction `814957b`.
The earlier migration report above describes its historical baseline, not the
current implementation status. All 67 existing concept declarations have been
converted to common entity declarations; 60 relationship-type concepts were
added. The registry, semantic graph, KnowledgeResolver and initial Explorer
integration now support the common representation.

Declared capabilities are not evidence of execution authorization. Authorization
and runtime availability remain unresolved until authoritative governance
establishes them. Boolean relation aggregation supports decisive false evidence
for all and decisive true evidence for any; the opposite result requires complete
visible evidence. Missing or hidden targets must not be treated as complete.

Stable entity IDs are supported, but domain-qualified relation references remain
in migrated consumers and require normalization. The compatibility facade and
legacy projections remain pending consolidation. No tests were run for this
checkpoint; runtime correctness and full migration completeness are unverified.

## Package 3 — API and Workspace checkpoint

The API and Workspace static declarations, named service fulfillment and named composition factories were introduced in `d58f9c7`. EntryOrchestrator children were migrated to named composition and its legacy ownership duplicate was removed. API invocation validates input and result independently of transport. Follow-up changes preserve mandatory behavioral state machines, service-only normalization and root Workspace bootstrap, and route presentation, cleanup and target resolution through named Workspace services. The authoritative structural projection exposes live Workspace slot shells as structural-only records, and the Runtime Explorer retains actual Workspace ownership independently of visual grouping. Runtime verification remains deferred. **Implementation Complete — Awaiting Verification.**

## Package 7 — modality-independent capability exposure

Functional layers now accept authoritative `exposure` declarations. The
normalized syntax separates `visual` and `agentic` booleans and may map stable
capability names to an inbound intent plus fixed arguments. Default agentic
exposure is false. KnowledgeResolver exposes the declaration through the
authoritative capability summary without granting execution authority.

The Runtime Explorer agent has discovery and execution tools for exact live
instance IDs. Execution resolves the target through caller-authorized registry
identity, requires explicit agentic exposure, merges only declared/fixed and
caller-supplied arguments, establishes an ordinary declared Messenger
subscription, and sends the mapped intent through existing domain and contract
governance. Structured Messenger outcomes are returned to the agent response.

Pizza Factory Supplier, Consumer and Factory orchestrators declare explicit
agentic capabilities for activation, creation, baking, state queries and
food/delivery workflows. The agent does not contain Pizza-specific fulfillment
or invoke private implementation methods.

## Package 6 — presentation and settings architecture

Framework Workspaces now expose named settings update/removal/context services.
Settings values are shallowly resolved across explicit underlying Workspace
layers with nearest-layer precedence. InteractionComponents read settings from
their actual presentation Workspace, not from Orchestrator ownership.

EntryOrchestrator declares named presentation relationships and migrates its
main entry, navigation, loading, landing and documentation presentations to
`requestPresentation({presentation: "name"})`. LandingPageOrchestrator uses the
same declaration mechanism. SettingsDemoOrchestrator owns one application,
restaurant and Tokyo Workspace plus their three presentation components.
Underlying Workspaces provide cumulative effective settings; local updates and
override removal flow through authorized ordinary intents and Workspace setting
services. Individual components consume the resulting context through declared
settings contracts.
