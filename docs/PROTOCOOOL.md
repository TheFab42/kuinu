# Kuinu Protocoool — Nadira target protocol

Status: architectural decisions AD-01–AD-14 approved by the maintainer on 2026-12-13. Reference syntax is illustrative; the behavioral layer adapter described below is implemented in the current runtime baseline. The current runtime baseline remains [PROTOCOL.md](PROTOCOL.md). API/Workspace service boundaries and Orchestrator composition are implemented; semantic graph migration and presentation redesign remain outside this implementation.

## Approved architectural decisions

| ID | Decision |
|---|---|
| AD-01 | Everything knowable before instantiation is discoverable without executing application behavior. Derive knowledge deterministically from authoritative sources rather than duplicating it. |
| AD-02 | Entity is the common knowledge abstraction; Concept is non-executable, Component executable. This is not a required implementation inheritance hierarchy. |
| AD-03 | Stable entity identity is independent of domain membership. Registration and instance identities are distinct; identity never bypasses governance. |
| AD-04 | Knowledge and data share deterministic resolution principles, explicit sources, dependencies and provenance. Unknown is not false. AI interpretation is not deterministic resolution. |
| AD-05 | Declarative knowledge is t0; authorized contextual evolution and runtime observations form tn. Multiple contexts may evolve independently. Learning cannot silently redefine contracts or identity. |
| AD-06 | Capabilities are discoverable from authoritative contracts and behavioral declarations, not a duplicate semantic catalog. Distinguish declared, authorized and currently available capabilities. Discovery is not execution authority. |
| AD-07 | State machine structure and intent mappings are declarative; action and guard functions fulfill them at instance level. Preserve recipient sovereignty and existing execution guarantees. |
| AD-08 | Data models, constraints and resolution dependencies are declarative. External contracts and internal data remain distinct. Standardize value semantics and derive types where unambiguous. |
| AD-09 | Operational composition declarations establish possible ownership and constrain instantiation. Actual ownership is runtime evidence. Presentation, communication and authorization remain independent. |
| AD-10 | Intended subscriptions are declarative where possible. Composition-based, class-based and explicit runtime-specific subscriptions (including collections) are first-class, subject to authorization and compatibility. |
| AD-11 | Entity declarations do not imply functional layers. Layers are explicit, independently fulfilled and resolved; inheritance does not implicitly merge or overwrite declarations. |
| AD-12 | Context and settings are explicitly consumed and deterministically resolved. Context cannot implicitly change identity, contracts, authorization or behavioral boundaries. Knowledge context remains distinct from settings and application data. |
| AD-13 | Protocol version, framework version and knowledge revision evolve independently. Breaking changes require explicit migration; unsupported declarations must not be silently interpreted. |
| AD-14 | Every behavioral layer explicitly declares a state machine with a valid default state. All behavioral actions belong to that machine. No implicit machines, states or actions. |
| AD-15 | Behavioral capability exposure is independent of authorization, contracts, subscriptions and state availability. `exposure` declarations control visual and agentic discoverability and may never extend beyond the authoritative capability declaration. |

These identifiers are local to this target redesign, not replacements for historical decision identifiers.

## Subscription consolidation

Kuinu uses Messenger as the only intent subscription engine. A named
subscription is a declaration of intended communication, independent from
ownership, domain authorization and intent contract compatibility:

```js
subscriptions: {
    pizzaSelection: {
        target: {entity: "ActiveInactiveItem"},
        scope: "descendants",
        direction: "outbound",
        intents: ["activate", "inactivate"]
    },
    pizzaSelectionResult: {
        target: {entity: "ActiveInactiveItem"},
        scope: "descendants",
        direction: "inbound",
        intents: ["clicked"]
    }
}
```

Target references may be `composition`, `entity` or `instance`. Scope is
`owned`, `descendants`, `instance` or `context`; `direction` is independently
`inbound` or `outbound`. Scope never grants authorization. The existing
`inbound` and `outbound` arrays are accepted as legacy composition-declaration
syntax and normalized to explicit directional declarations.

Application-declared subscriptions, explicit runtime declarations and
automatic owned-component subscriptions are resolved through Messenger and
carry provenance. Automatic owner subscriptions are framework-policy
subscriptions. Established relationships are removed on participant
disposal and remain distinct from state-machine behavioral availability.

## Foundational t₀ → tₙ principle

Kuinu knowledge evolves from an immutable declarative baseline to authorized
contextual and runtime knowledge:

- **t₀** is the authoritative declarative baseline for a revision.
- **tₙ** is authorized contextual evolution and runtime evidence.
- Multiple instances and contexts may evolve independently from the same t₀.
- Declared, derived, acquired and observed knowledge remain distinguishable.
- Deterministic resolution uses identical authoritative inputs, context and
  rules to produce identical results.
- Evolution cannot silently redefine contracts, identity or behavioral
  architecture.

This principle applies to behavior, data, composition, communication,
presentation, knowledge and capabilities. AI interpretation may contribute
context but is not deterministic resolution.

## Reference declaration

```js
static declaration = {
    identity: {},
    semantics: {},
    properties: {},
    relations: {},
    layer: {
        dataContract: {
            input: {value: {}, binding: {}, callback: {}},
            output: {value: {}, binding: {}, callback: {}}
        },
        settingsContract: {},
        intentContract: {inbound: {}, outbound: {}},
        serviceContract: {},
        dataModel: {},
        intentMapping: {},
        stateMachine: {defaultState: "Default", rules: {Default: {}}},
        composition: {},
        subscriptions: {},
        presentation: {}
    }
}
```

Every behavioral layer must declare a state machine with a valid default state. All other unused layer sections may be omitted with deterministic normalization. The optional layer establishes executable fulfillment obligations. Concepts have no executable layer, lifecycle or Messenger requirement. Infrastructure classes may carry semantic identity without contributing a layer. Orchestrators and InteractionComponents require behavioral layers and may provide services. APIs require service fulfillment and prohibit behavioral state machines. Workspaces require service fulfillment and may declare behavioral layers. Concepts have neither.

## Concept reference: HolyOven.json

```json
{
    "identity": {
        "id": "holyOven",
        "name": "Holy Oven",
        "type": "Concept"
    },
    "semantics": {
        "description": "The source of pizza by playful convention."
    },
    "relations": {
        "refersTo": ["pizzaOven"]
    }
}
```

Identity is intrinsic. Semantics express meaning, not authority. Properties express structured facts, for example `culturalSignificance: {dataType: "string", value: "Sacred"}`. Relations are directed stable entity references, declared once by their authoritative source; reverse navigation is derived subject to authorization.

## Common entity knowledge

Concepts and components share the common entity declaration:

```js
{
    identity: {id: "pizza", name: "Pizza", type: "Concept"},
    semantics: {description: "A baked dish of dough and toppings."},
    properties: {},
    relations: {}
}
```

Entity identity is independent of registration and runtime instance identity.
Components may additionally declare executable functional layers. Concepts have
no lifecycle or Messenger obligations. Entity declarations are resolved by
the same `KnowledgeResolver`; component layers remain separate authoritative
sources for derived capabilities.

## Relationship type entities

Relationship types are first-class concepts with stable identities. The
foundational vocabulary includes `contains`, `represents`, `produces`,
`requires`, `hasIngredient`, `uses`, `refersTo`, `associatedWith`,
`instanceOf` and `inverseOf`. Application-specific relation types are ordinary
entity declarations.

```js
{
    identity: {id: "hasIngredient", name: "Has Ingredient", type: "Concept"},
    semantics: {description: "Relates an entity to an ingredient."},
    properties: {transitive: {dataType: "boolean", value: false}},
    relations: {inverseOf: ["ingredientOf"]}
}
```

Relationship semantics never grant authorization, ownership or execution.
Inverse navigation is derived from explicit `inverseOf` declarations.
Mathematical characteristics are declared properties, never inferred from
natural-language semantics.

## Unified value declaration

```js
{
    dataType: "string",
    optional: true,
    nullable: false,
    defaultValue: "Margherita",
    constraints: {},
    semantics: {},
    resolve: []
}
```

Use the same vocabulary for concept properties, data models, data contracts, intent parameters/results, service contracts and settings. Not all fields apply everywhere. Optional permits omission; nullable permits explicit null; defaultValue supplies a fallback upon omission. Value is a directly declared value where applicable. Preserve value (direct), binding (read-only on demand), callback (parameterized value-producing functionality) and intent (behavioral request) distinctions.

```js
dataModel: {
    pizzaName: {resolve: [{method: "value", source: "pizzaName"}]},
    temperature: {resolve: [{method: "binding", source: "temperature"}]},
    caption: {
        dataType: "string",
        resolve: [{method: "derive", source: "pizzaName", modifier: "formatCaption"}]
    }
}
```

The implementation fulfills formatCaption. Types may be inferred from unambiguous authoritative sources. Knowledge rules may derive properties from relations, e.g. vegan compatibility from hasIngredient; incomplete evidence must remain unresolved where appropriate. Rule language and exact resolution/defaulting semantics remain open.

## Capability exposure and modality-independent execution

Behavioral layers may declare capability-level modality exposure:

```js
exposure: {
    bakePizza: {
        visual: true,
        agentic: true,
        intent: "bakePizza",
        semantics: {purpose: "Bake the created pizza"}
    },
    resetFactory: {
        visual: true,
        agentic: false
    }
}
```

Exposure is declarative and independent of authorization, contract compatibility,
subscription establishment and state-machine availability. Capabilities without
an explicit `agentic: true` entry are not agentically discoverable. An `intent`
and optional `arguments` mapping may expose a stable capability name without
duplicating behavioral fulfillment. The Runtime Explorer agent resolves live
targets, discovers only agentic exposure, and sends ordinary declared intents
through Messenger. Structured execution outcomes preserve executed, ignored,
failed and exception information; no provider text is converted into framework
code.

## Behavior and fulfillment

### AD-14 — Explicit mandatory state machine per behavioral layer

Approved by the maintainer on 2026-12-13. Entities may exist without functional layers. Every behavioral layer explicitly declares its own state machine and valid default state. A single actionless state is valid. All behavioral actions belong to a declared state machine; actions need not cause transitions. The framework never synthesizes implicit states, actions or state machines. Internal implementation functions, lifecycle hooks, data modifiers and service fulfillment are not behavioral actions. Intent mappings to behavioral actions must resolve within the corresponding declared state machine. This decision complements AD-07 and AD-11 and supersedes any earlier interpretation permitting omission of a state machine within a functional layer.


```js
intentContract: {
    inbound: {
        bakePizza: {
            semantics: {purpose: "Bake the prepared pizza"},
            parameters: {},
            result: {dataType: "boolean"}
        }
    },
    outbound: {pizzaAvailable: {}}
},
intentMapping: {
    inbound: {bakePizza: [{action: "bake"}]}
},
stateMachine: {
    defaultState: "Prepared",
    rules: {
        Prepared: {
            actions: {
                bake: {guard: "ovenReady", interState: "Baking", target: "Ready"}
            }
        },
        Baking: {},
        Ready: {}
    }
}
```

Instance fulfillment:

```js
guards: {ovenReady: () => this.#oven.isReady()},
actions: {
    bake: async () => {
        await this.#oven.bake()
        return true
    }
}
```

Validate declaration references and fulfillment correspondence. Preserve existing response semantics, failure handling, recipient sovereignty and transition guarantees unless explicitly revised. State-specific implementations may use named fulfillment references.

## Composition and subscriptions

```js
composition: {
    bakery: {entity: "bakery", cardinality: "1"},
    consumers: {entity: "hungryKuinu", cardinality: "0..n"}
},
subscriptions: {
    bakery: {
        target: {composition: "bakery"},
        outbound: ["createPizza", "bakePizza"],
        inbound: ["pizzaAvailable"]
    }
}
```

```js
this.#bakery = await this.#orchestrator.instantiate({
    component: "bakery",
    contract: {value: {ovenName: "Holy Oven"}}
})
```

Resolve registration, authorize, validate composition, establish ownership and applicable subscriptions. Cardinality is a structural constraint, not an immediate creation requirement. Runtime-specific subscriptions remain supported, including collection members and cross-ownership communication. Dynamic type selection, registration ambiguity and cardinality enforcement timing remain open.

## Presentation

Workspace reference:

```js
presentation: {
    modality: "visual",
    slots: {
        header: {}, main: {}, left: {}, right: {}, footer: {},
        modal: {capacity: 1}
    },
    policies: ["Replace", "Coexist"]
}
```

Orchestrator reference:

```js
presentation: {
    showFactory: {
        workspace: "entryWorkspace",
        claims: [{component: "factoryPage", slot: "main", policy: "Replace"}]
    }
}
```

```js
await this.#orchestrator.requestPresentation({presentation: "showFactory"})
```

Named and explicit runtime presentation requests operate within declared constraints. Preserve Workspace resolution, modality independence and ownership separation. IC structural composition is declarative; rendering, styling and event handling fulfill declarations.

## Domain model reference

```json
{
    "protocolVersion": "2.0",
    "domains": {
        "characters": {
            "domains": {
                "culture": {
                    "entities": {
                        "holyOven": {
                            "path": "./characters/culture/holyOven.json",
                            "discovery": {"read": "global"}
                        }
                    }
                }
            }
        },
        "demo": {
            "domains": {
                "pizzaFactory": {
                    "entities": {
                        "bakery": {
                            "path": "./demo/pizzaFactory/Bakery.js",
                            "access": {"instantiate": "self", "receiveIntents": "self"},
                            "discovery": {"read": "global", "structure": "self"}
                        }
                    }
                }
            }
        }
    }
}
```

Version number, paths and permissions are illustrative, not changes to application authorization. Registration keys reference declared identities and are validated against them. Domain model governs organization, resource location, registration, access and discovery, not entity meaning. Discovery and execution authorization remain independent.

## Complete illustrative Bakery

```js
import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class Bakery extends InteractionComponent {
    static declaration = {
        identity: {id: "bakery", name: "Bakery", type: "InteractionComponent"},
        semantics: {purpose: "Produce pizza", description: "Prepares and bakes pizzas."},
        relations: {represents: ["pizzaBakery"], produces: ["pizza"]},
        layer: {
            dataContract: {
                input: {
                    value: {
                        pizzaType: {dataType: "string", defaultValue: "Margherita", optional: true}
                    }
                },
                output: {
                    binding: {currentPizza: {dataType: "object", nullable: true}}
                }
            },
            dataModel: {
                pizzaType: {resolve: [{method: "value", source: "pizzaType"}]}
            },
            intentContract: {
                inbound: {
                    createPizza: {semantics: {purpose: "Prepare a pizza"}, parameters: {}},
                    bakePizza: {semantics: {purpose: "Bake the prepared pizza"}, parameters: {}}
                },
                outbound: {pizzaAvailable: {parameters: {pizza: {dataType: "object"}}}}
            },
            intentMapping: {
                inbound: {
                    createPizza: [{action: "create"}],
                    bakePizza: [{action: "bake"}]
                }
            },
            stateMachine: {
                defaultState: "Idle",
                rules: {
                    Idle: {actions: {create: {target: "Prepared"}}},
                    Prepared: {actions: {bake: {interState: "Baking", target: "Ready"}}},
                    Baking: {},
                    Ready: {}
                }
            }
        }
    }

    #pizza = null

    #interactionComponent = this.defineInteractionComponent({
        layer: Bakery.declaration.identity.id,
        actions: {
            create: async () => {
                this.#pizza = {
                    type: await this.#interactionComponent.data("pizzaType"),
                    baked: false
                }
            },
            bake: async () => {
                this.#pizza.baked = true
                await this.#interactionComponent.intent2Owner({
                    type: "pizzaAvailable",
                    intent: {pizza: {...this.#pizza}}
                })
            }
        },
        outputFulfillment: () => ({
            binding: {
                currentPizza: () => this.#pizza ? {...this.#pizza} : null
            }
        })
    })
}
```

This is a simplified reference, not executable against the current runtime, not a complete production Bakery workflow, and not a migration of the existing class.

## Knowledge resolution and runtime

Declarative baseline t0 and authorized contextual/runtime evolution tn feed one authoritative knowledge resolution architecture. Human Explorer, AI and software consumers receive independently authorized projections. DataResolver retains instance data responsibility; KnowledgeResolver generalizes entity, declaration and runtime discovery. Provenance, completeness and unknown values must remain explicit. No separate AI truth or Explorer truth. Retain Messenger, Gate, state machine and Workspace enforcement wherever feasible.

## Implementation impact and open design

Preliminary high-impact areas: ModuleRegistry, InteractionComponent, Orchestrator, SemanticResolver/KnowledgeResolver and Runtime Explorer. Medium to high: DataResolver. Medium: ContractHandler, StateMachine, Messenger, Workspace and API. Lower: Gate and FabElement. Verify against actual source before implementation.

Before freezing normative syntax, settle:
1. Identity namespacing and multiple registrations.
2. Layer identification and inheritance resolution.
3. Exact value validation, defaulting and resolution semantics.
4. Dynamic composition types, cardinality and UI composition.
5. Knowledge rules, provenance, mutation and context precedence.
6. Migration strategy and conformance tests.

Complete representative Orchestrator, Workspace and API examples remain outstanding. No full learning infrastructure is required merely to release Nadira. Migrate components, adapt Explorer and add execution view after protocol design and implementation. Preserve existing security and behavioral guarantees.

Quality criteria: deterministic, discoverable, non-redundant, enforceable and readable. Prefer less developer effort, not additional descriptive duplication.

## Implementation checkpoint — entity foundation

The registry now validates explicit common entity metadata, separates metadata-only class declarations from executable layers, checks duplicate explicit stable identities across the candidate catalog, and retains registration references in its trusted semantic snapshot. Legacy declarations remain unchanged. Target executable layers are explicitly rejected until fulfillment support exists. No public discovery access is added. Concept graph projection, reference resolution, migration and integration verification remain outstanding. Identity grammar is provisional. Unit tests added; execution not verified in the repository environment.

## Implementation checkpoint — shared value validation

ContractHandler delegates existing value checks to ValueDeclaration, preserving enum and format behavior and legacy null defaults unless nullable is explicit. The new resolveInput helper distinguishes omission, explicit values and validated defaults; it is not yet wired into fulfillment registration or DataResolver. Required values remain required even with a default in this target helper. General constraints, callable optionality, static data models and full migration remain pending. Tests added but not executed.

## Implementation checkpoint — optional input fulfillment

ContractHandler now resolves omitted optional direct values using ValueDeclaration, stores validated defaults in copied fulfillment records, and preserves absence without logging a missing fulfillment. Explicit undefined is rejected; required values and callable fulfillment requirements remain unchanged. DataResolver accepts defaultValue alongside legacy default, preferring the explicit new field, and preserves explicit null subject to attribute validation. Callable optionality, inferred data types, static models, output/intent/service omission alignment and integration verification remain open. Regression test added, not executed.

## Implementation checkpoint — declarative behavioral layers

`LayerDeclaration` centrally normalizes target functional layers without
modifying authoritative declarations. Omitted optional sections normalize to
empty records, while a functional layer must explicitly declare a state
machine with a valid default state. Validation covers state rules,
transitions, initial actions, intent mappings, contract references, internal
data resolution, modifiers and ownership shape. `ModuleRegistry` resolves
target layers by stable entity identity across its existing class hierarchy,
then resolves cross-layer internal data dependencies and inferred types.

Instance fulfillment resolves named actions, guards and data modifiers,
rejects missing, invalid or unused fulfillment, preserves guard-only actions
and prevents instance structures from overriding declarative behavior.
Legacy definitions remain supported. API/Workspace target declarations and
named service boundaries are implemented. Semantic graph migration,
presentation redesign and subscription redesign remain outside this
implementation.

## Implementation checkpoint — common entity knowledge

`KnowledgeResolver` now resolves authorized common entity declarations,
properties, named relationships and derived capabilities. `SemanticGraph`
projects entity identity, registration, relationship type and functional layer
knowledge into one trusted graph. `SemanticResolver` remains a compatibility
facade over the authoritative resolver.

Knowledge properties support direct `value` declarations and explicit
`property`/`relation` resolution. The `relation` method supports `all` and
`any` boolean aggregation. Empty or incomplete relation evidence remains
unresolved rather than becoming vacuously true or false. Context may supply
`acquired` and `observed` evidence; contradictions remain visible with
provenance and never overwrite declared t₀ knowledge.

The Runtime Explorer consumes the same authorized knowledge representation
through `discoverKnowledge`, `describeKnowledge` and `resolveKnowledge`.
The inspector exposes properties, declared capabilities and provenance.
Semantic capability availability remains unresolved unless authorized runtime
evidence establishes it.

## Implementation checkpoint — first migrated component

PromptComponent now uses the target entity declaration, static state machine, intent mapping and inferred data model. Optional defaults reside in its input contract. The existing layer name is retained as stable ID for compatibility; UI definition and submit behavior are unchanged. Existing callers are unchanged. Browser and integration verification remain pending.

## Implementation checkpoint — composition planning foundation

CompositionDeclaration validates member references, cardinality and composition-based subscription declarations, and resolves a unique registration from supplied candidates. Planning checks live and pending counts supplied by the caller; it does not reserve capacity, create instances, authorize access or establish subscriptions. Ambiguous registrations fail closed. Minimum cardinality enforcement timing, class-based declarations, registry integration, atomic reservations, destruction handling and Messenger integration remain outstanding. Existing runtime subscriptions are unchanged. Target composition remains unsupported by the executable layer adapter until enforcement is connected. Tests added, not executed.

## Implementation checkpoint — ownership registration enforcement

The registry now checks explicit owner composition at live registration, rejects undeclared or ambiguous members, and enforces maximum cardinality against registered owned instances. Member identity is retained on the internal live record; existing rollback/destruction removes it with that record. Legacy owners remain unchanged. This is a synchronous registration-boundary guard, not a pre-construction reservation: named factory requests, pre-constructor validation, automatic subscriptions, minimum cardinality and target layer acceptance remain pending. No application composition declarations are enabled yet. Integration tests have not been run.

## Implementation checkpoint — named orchestrator instantiation

Orchestrator layers expose instantiate({component, id, contract, targetWorkspace, subscriptions}). The registry resolves and authorizes the declared target and reserves maximum cardinality among named requests before calling the existing IC/Orchestrator factory; reservations are released in finally. Gate derives the owner from the caller. This is transitional: reservations are not yet consumed atomically by registration, legacy factory calls can compete with named requests, and registration still infers the member by entity. Automatic declarative subscriptions, IC composition, Workspace/API factories and integration tests remain outstanding. No application composition declarations enabled.

## Implementation checkpoint — reservation consumption and outbound subscriptions

Named factory calls carry the owner-scoped reservation token through Kuinu to live registration. Explicit composition owners require a matching reservation; registration checks other pending reservations and consumes its own after successful registration. Legacy owners remain unchanged. Declared owner-to-child outbound subscriptions merge with explicit runtime subscriptions and use existing Messenger instantiation checks. Child-to-owner automatic subscription behavior is unchanged; declared inbound restrictions are not enforced yet. Target layer acceptance, pre-construction token validation for direct factory callers, exact registration propagation for multiply registered classes, IC composition, integration tests and application migration remain pending.

## Implementation checkpoint — composition-derived structural discovery

Target executable declarations accept composition and subscription metadata separately from legacy contract sections. After catalog construction, the registry resolves composition entity references to unique supported executable registrations. Declared structural discovery derives ownership edges from these resolved members, using the existing authorized selected-endpoint filter; legacy ownership remains a fallback for unmigrated classes. No application composition is migrated in this checkpoint: lifecycle and factory integration must be verified first. Tests have not been executed. Semantic graph projection beyond structural discovery remains pending.

## Implementation checkpoint — Pizza Factory supplier migration

SupplierOrchestrator now declares stable identity, state structure, intent mappings and named action/guard fulfillment. Existing contracts, layer identifier and business behavior are retained. Source inspection established that the supplier does not own Bakery; the main PizzaFactoryOrchestrator owns supplier, consumer and page. This is a prerequisite migration, not a completed operational composition migration. Consumer, page and main owner migration and runtime verification remain pending.

## Implementation checkpoint — consumer and page behavioral migration

ConsumerOrchestrator and PizzaFactoryPage use static behavior declarations. Consumer guard-only requestFood remains guard-only; page retains transitional legacy ownership inside its normalized layer until UI composition is supported. Existing identifiers and UI are retained. Runtime and syntax verification remain outstanding.

## Implementation checkpoint — main factory composition pilot

PizzaFactoryOrchestrator declares its supplier, consumer and page as named composition members, with cardinality 1 each. Existing outbound subscriptions move to static declarations; activation uses named instantiation with existing instance IDs. State-specific action implementations remain distinct. Legacy duplicate ownership is removed for this owner. This pilot is committed but not syntax or runtime verified; minimum cardinality enforcement and UI composition remain pending.

### Package 3 — API and Workspace service boundaries

Named composition declares permitted children and cardinality; explicit instantiation establishes ownership. Orchestrators may compose Orchestrators, InteractionComponents, APIs and Workspaces. API instances are private to their owning Orchestrator. Named services declare parameters and results, fulfilled by named functions. Validation surrounds invocation independently of transport. Workspaces provide modality-specific presentation services for present, withdraw and resolveTarget; the root Workspace is explicit framework bootstrap infrastructure. Presentation ownership and authorization remain independent of service declaration. The authoritative structural projection exposes Workspace slot shells without counting them as actual Workspace instances. **Implementation Complete — Awaiting Verification.**

### Package 6 — presentation and Workspace settings

Named presentation declarations use the following syntax:

```js
presentation: {
    navigation: {
        component: "NavigationInteractionComponent",
        workspace: "EntryWorkspace",
        target: "header",
        intent: "present",
        policy: "replace",
        priority: 0,
        reveal: "oncomplete"
    }
}
```

An Orchestrator invokes a declaration with
`requestPresentation({presentation: "navigation"})`. The Workspace remains the
exclusive admission authority and may resolve `coexist`, `replace` or `stay`
policies. Equal priority requests resolve newest-first.

Workspace settings are declared with `settingsContract` and supplied with
`settings` at instantiation. Runtime updates use
`updateWorkspaceSettings({targetWorkspace, settings})` and removals use
`removeWorkspaceSettings({targetWorkspace, names})`. The effective Workspace
context is shallowly merged with explicit underlying Workspace layers; the
nearest layer takes precedence and objects remain complete values. Interaction
Components read `setting("language")` or `settingsContext()` on render.
