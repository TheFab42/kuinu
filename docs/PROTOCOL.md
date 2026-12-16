# Kuinu Protocol — Nadira

**Nadira target redesign:** See [PROTOCOOOL.md](PROTOCOOOL.md) for approved AD-01–AD-14 and illustrative target declarations. Behavioral layer normalization and common entity knowledge resolution are implemented; API/Workspace composition and advanced learning/persistence remain outside this runtime baseline.

Status: agreed normative specification, with current JavaScript implementation notes. This document is not a completed runtime conformance audit. ARCHITECTURE.md defines the architectural foundations; REQUIREMENTS.md tracks extensions; RUNTIME.md will describe implementation mechanics.

MUST and MUST NOT express normative rules; SHOULD expresses recommended practice. JavaScript examples illustrate the current implementation, not a restriction on future implementations.

## 1. Layers and declarations

- PROT-001 — A layer is an independently declared functional unit within a component instance. It does not acquire independent identity or ownership.
- PROT-002 — A layer MAY use explicitly exposed capabilities of underlying layers. Inheritance MUST NOT implicitly merge or overwrite protocol declarations.
- PROT-003 — Class declarations specify contracts and semantics; instance definitions implement their fulfillment and behavior. Contract structure MUST remain stable during an instance lifetime.
- PROT-004 — Communication and contract resolution MUST identify the applicable layer unambiguously. Explicit layer selection is supported; defaults must be deterministic.

Current JavaScript pattern: static declaration = {identity: {...}, semantics: {...}, layer: {stateMachine: {...}, dataContract: {...}, intentContract: {...}}}; instance definition via defineInteractionComponent or defineOrchestrator, referencing the stable identity ID. Every behavioral layer explicitly declares a state machine with a valid default state (AD-14). Service-only layers do not require a behavioral state machine; APIs prohibit behavioral state machines. Legacy string-layer declarations remain supported.

Entity knowledge uses the common `{identity, semantics, properties, relations}`
shape. Relationship type entities are ordinary concepts. `KnowledgeResolver`
provides authorized discovery, description and deterministic property
resolution. It does not grant execution authority.

The same class may have one semantic identity and multiple domain-specific
registrations; different sources claiming the same identity are rejected.
Discovery exposes only registrations individually authorized for the caller.
During framework-only bootstrap, a class whose qualified relationship target's
domain has not loaded remains registered, but its entity knowledge is unavailable
and diagnosed as incomplete. Application-model loading revalidates the complete
catalog and rejects unresolved dependencies.

## 2. Semantics

- PROT-005 — Semantics describe purpose, user goals and guidance. They do not grant authority or substitute for formal contracts or state machine constraints.
- PROT-006 — Distinguish contextual meaning from changing application facts. Availability, prices and other facts belong in data, services, enums or state, not duplicated semantic descriptions.
- PROT-007 — Future dynamic semantic resolution MUST be explicitly declared, deterministic and descriptive, without mutating contracts. See REQ-001. Dynamic semantics are not asserted to be implemented.

## 3. Data contracts

- PROT-008 — Input and output contracts distinguish value, binding and callback. Values are supplied directly; bindings retrieve information on demand; callbacks delegate parameterized value-producing functionality.
- PROT-009 — Bindings are read-only from the consumer perspective and do not imply automatic synchronization.
- PROT-010 — Callbacks MUST NOT serve as behavioral command channels. Behavioral requests use intents. A callback's technical ability to cause side effects does not authorize that use.
- PROT-011 — The owner fulfills input contracts; the component explicitly fulfills output contracts. Consumption does not transfer data authority.
- PROT-012 — Runtime-resolved enums may vary their available values through declared resolvers without changing contract structure.

Current declaration example:

```js
dataContract: {
    input: {
        value: { ovenName: {dataType: "string", defaultValue: "Pizza oven"} },
        binding: { pizzaName: {dataType: "string"} },
        callback: {}
    },
    output: {
        value: {},
        binding: { ovenState: {dataType: "string"} },
        callback: {}
    }
}
```

## 4. Internal data model

- PROT-013 — External input consumption MUST be declared and resolved through the internal data model, rather than directly accessing input fulfillment.
- PROT-014 — Resolution dependencies and ordering MUST be explicit. The internal model SHOULD represent application-relevant data; private implementation attributes remain legitimate.
- PROT-015 — Internal data is layer-private unless explicitly exposed. Neither data model declaration nor semantic discovery automatically grants external access.

Current example:

```js
dataModel: () => ({
    ovenName: {
        dataType: "string",
        resolve: [{method: "value", source: "ovenName"}],
        default: "Pizza oven"
    },
    pizzaName: {
        dataType: "string",
        resolve: [{method: "binding", source: "pizzaName"}]
    },
    caption: {
        dataType: "string",
        resolve: [{
            method: "derive",
            source: "ovenName",
            modifier: name => name + " — ready"
        }]
    }
})
```

## 5. Intents and execution

- PROT-016 — Inbound and outbound intent contracts declare communication capabilities, parameters and results where applicable. An intent is distinct from its recipient's internal action.
  - An omitted parameter declaration leaves parameters unconstrained by the framework; the component retains responsibility for their interpretation and validation.
  - An explicit empty `parameters: {}` declaration accepts no parameters. A nonempty declaration constrains permitted names, types and declared constraints; parameters are mandatory unless explicitly optional.
  - Each declared endpoint contract MUST be enforced at dispatch. Where both endpoints declare parameters, subscription MUST establish compatibility; an unconstrained endpoint does not invalidate a subscription.
  - Result declarations are likewise optional constraints; any declared result guarantee MUST be enforced. Where both endpoints declare results, subscription MUST establish compatibility; otherwise enforce the declared endpoint at runtime.
  - Dynamic intent parameter constraints require further runtime integration; static constraints are the current implementation baseline.
- PROT-017 — The recipient retains sovereignty over intent mapping and permitted execution. External behavioral actions of ICs and Orchestrators MUST pass through declared state-machine behavior.
- PROT-018 — An inbound intent selects exactly one mapped action. Mapping alternatives are resolved by sender instance, then sender class, then unrestricted fallback; within each category the first matching declaration wins. An unmatched intent does not execute an action. Explicit action sequences belong to orchestration (such as executeActions), not inbound mapping. There is no implicit transaction, rollback or compensation.
- PROT-019 — A valid negative business result is not an execution failure. Business interpretation and compensation require explicit behavior. Sequential action execution MUST stop on rejection or failure; already initiated parallel actions are not implicitly cancelled.
- PROT-020 — Distinguish execution completed, rejected before permitted execution, and failed during execution or result validation. Invalid results MUST NOT be represented as successful execution.

Current mapping example: intentMapping: {inbound: {bakingStarted: [{action: "bakingStarted"}]}}.

### Subscription declarations

Subscription declarations are named Messenger declarations, independent of
domain authorization and behavioral state availability. Their target may
reference a named composition entry, an entity or an instance:

```js
subscriptions: {
    activateItems: {
        target: {entity: "ActiveInactiveItem"},
        scope: "descendants",
        direction: "outbound",
        intents: ["activate", "inactivate"]
    }
}
```

Supported scopes are `owned`, `descendants`, `instance` and `context`.
`inbound` means eligible targets publish to the declaring subscriber;
`outbound` means the declarer publishes to eligible targets. Both directions
require independent declarations. Context participation must be explicit.

Legacy instantiation and class subscription APIs remain compatibility inputs
while declarative subscriptions migrate. Messenger exposes discovery through
`discoverSubscriptions()` for authorized Orchestrators and
InteractionComponents. The result distinguishes declarations, established
relationships and provenance.

Current runtime response vocabulary: executed (with result and context), ignored (behavioral rejection, with reason/context), failed (execution failure), accepted (asynchronous dispatch, not completion). Certain invalid requests throw exceptions. These are implementation identifiers, not a claim that every failure path is normalized. A complete response-path audit remains necessary.

## 6. State machines

- PROT-021 — State machines define available actions, guards and transitions. Ordinary data attributes MUST NOT become a parallel behavioral authorization mechanism.
- PROT-022 — A rejected guard MUST NOT initiate its transition. A successful action may complete the declared target transition.
- PROT-023 — Failure after entering an intermediate state MUST NOT implicitly restore the source state or enter the success target. Explicit failure transitions are a future extension (REQ-004). Independent permitted concurrent actions may change state.
- PROT-024 — No implicit rollback of side effects. A valid negative business result does not trigger failure recovery.

### Capability exposure

Functional layers may declare `exposure`, keyed by stable capability name:

```js
exposure: {
    createPizza: {
        visual: true,
        agentic: true,
        intent: "workflowAction",
        arguments: {workflow: "supplier", action: "createPizza"}
    }
}
```

The default for agentic exposure is false. Exposure intersects with, but does
not replace, domain authorization, intent contract validation, subscriptions,
guards and state-machine availability. Agentic discovery consumes the same
authorized entity knowledge and exposes no arbitrary methods or private API
instances. Execution uses named Messenger intents or the recipient's ordinary
behavioral route and returns the established structured execution outcome.

Current StateMachine.js uses defaultState, rules, actions, guard, interState, target and action; duplicate running actions are prevented and revision checks prevent an older transition from overwriting a newer transition. Target static declarations store the machine structure, while instance fulfillment supplies named action and guard functions. Example:

```js
stateMachine: {
    defaultState: "Idle",
    rules: {
        Idle: {
            definition: {id: 0, priority: 0},
            actions: {
                bake: {
                    interState: "Baking",
                    target: "Ready",
                    action: "bake"
                }
            }
        },
        Baking: {definition: {id: 1, priority: 0}, actions: {}},
        Ready: {definition: {id: 2, priority: 0}, actions: {}}
    }
}
```

## 7. Settings

- PROT-025 — Settings are contextual configuration, not an alternative application-data or behavioral command channel.
- PROT-026 — Consumed settings MUST be explicitly declared and resolved transparently. Settings MUST NOT implicitly override contracts, authorization or permitted behavior.

Current settingsContract declarations expose consumed settings to components; setting(name) and settingsContext() read resolved Workspace settings. Explicit underlying Workspaces provide cumulative effective settings with nearest-local precedence, and updateWorkspaceSettings/removeWorkspaceSettings authorize local changes or removal. Provenance is exposed only by the authoritative Workspace settings context.

## 8. Presentation

- PROT-027 — The Orchestrator determines presentation intent and constraints; the Workspace resolves presentation according to its capabilities and declared policies; the IC controls its internal representation.
- PROT-028 — Presentation and structural accommodation MUST NOT transfer ownership.
- PROT-029 — Unsupported presentation requests MUST NOT cause invented alternatives. Explicit fallback policies are a future extension (REQ-005).
- PROT-030 — Presentation is modality-independent in principle. The current visual Workspace is an implementation; generalized Interface remains REQ-003.

Presentation resolution considers visible claims only. Higher finite priority takes precedence; equal priority favors the most recent presentation sequence. Coexist admits the claim and continues resolution; Replace admits the claim and suppresses all lower-precedence claims, without excluding already admitted higher-precedence claims. Priority determines admission, not structural arrangement. Hidden claims and lifecycle-closing instances do not participate in priority evaluation.

Presentation claims execute sequentially in declaration order. Each successful claim remains effective if a subsequent claim fails. A failed claim propagates its original error and prevents execution of subsequent claims. Workspace attempts to restore the failed claim's previous presentation record and reconcile placement; recovery is best effort, not a batch-wide transaction or implicit business compensation.

Workspace slots may declare capacity as a positive safe integer or Infinity. Omitted capacity defaults to one for native modal slots and Infinity for regular slots. Capacity limits admission in precedence order independently of Replace/Coexist; excess claims remain parked and eligible for later resolution. Structural order is not determined by priority.

Presentation reveal is independent of replacement/coexistence policy: claim.reveal accepts "OnComplete" (default) or "Progressive". OnComplete keeps newly materializing compositions transparent and inert through awaited materialization and asynchronous reveal style reconciliation. Regular slots resolve admission before reveal; native modal slots await reveal before admitting the incoming claim and activating the dialog. Failed materialization or reveal propagates the original error; isolation and placement recovery are best effort. Destruction is a separate framework operation (see section 10); full transactionality and geometry stability remain open.

State changes trigger asynchronous priority reevaluation of tracked Workspaces. Notification failures MUST NOT change the lifecycle action outcome or prevent notification of other Workspaces. Each Workspace serializes its own presentation operations and evaluates current priorities.

Current example: requestPresentation({targetWorkspace: "EntryWorkspace", claims: [{id: "NavigationInteractionComponent", slot: "header", policy: "Replace"}]}).

## 9. API services

- PROT-031 — Class service contracts declare service capabilities, parameters and results; instance service definitions implement external invocation and response processing.
- PROT-032 — APIs MAY recognize and communicate external conditions through declared intents. Business recovery and authentication workflows belong to Orchestrators.
- PROT-033 — Technical recovery MUST be explicitly declared, bounded, observable and safe with respect to side effects. Declarative technical recovery is future REQ-006; no implicit retry guarantee is asserted.
- PROT-034 — External technology and backend implementation are independent of the protocol. Backend security remains independently required.

Service contracts may declare a singular result using the same value declaration conventions as service parameters. Declared results are validated after response transformation (or against the raw response when no response configuration exists); omission does not impose a result constraint. Error-rule execution failure must not replace the original request exception.

Current TestAPI.js uses serviceContract, defineAPI, serviceDefinition, URL/method/parameters and response rules, including a rule emitting accessDenied on a matching HTTP 401 response.

## 10. Identity, authorization and subscriptions

### Independent structural discovery

`discovery.structure` is an authorization policy distinct from `discovery.read`, accepted on registered components and domains. Its value has the existing domain-access shape: `"self"`, `"descendants"`, `"ancestors"`, `"branch"`, `"global"`, or `{"scope":"explicit","domains":["kuinu.demo"]}`. An explicit component structural policy supersedes inherited domain policy. Otherwise the nearest enclosing domain structural policy takes precedence, then deny by default. The scope is evaluated with the authenticated caller's domain and the target component's registered domain. Existing semantic read policies, capabilities, and execution authority are unchanged.

### Caller-authorized Domain Model projection

`Orchestrator.discoverDomainModel({limit})` is a read-only, caller-bound operation routed through Kuinu's protected Gate to the authoritative ModuleRegistry. The registry checks the requesting instance's authenticated identity and Alive lifecycle; the caller cannot supply a substituted requester. Default and maximum projection limit: 2000 records. The DTO contains `revision: null` (no unauthorized mutation information), `limit`, `total`, `truncated`, `complete`, `authorizationTruncated`, `nodes`, `edges`, and `authorization`.

Nodes are registered domain identities (`kind: "domain"`, qualified `domain`, authorized parent ID and directly visible class/instance counts), registered class identities (`kind: "class"`, qualified `classId`, `componentType` and `domain`), and currently Alive runtime identities (`kind: "instance"`, authorized identity/name/class/type/domain). Domain nodes include authorized empty subdomains. Membership is represented only by `domainContains` and `domainMember` typed edges; neither implies ownership or execution. Domain visibility follows nearest enclosing `discovery.structure` policy, and component metadata also requires independent structural authorization. Endpoints that cannot both be shown are not linked, and hidden component records do not contribute to counts. Class records do not depend on instantiation, and live records reflect registered Alive instances at the time of discovery.

Authorization records are `{from, to, operation}`, with `operation` independently being `receiveIntents` or `instantiate`. They represent *possible domain authorization between structurally visible class endpoints or between currently visible instance endpoints*, evaluated exclusively by ModuleRegistry's existing access predicate and the registered target's `access` policy. Direction is source → target. A `descendants` policy permits a source in the target domain or its descendants; `ancestors` permits a source in the target domain or its ancestors; `branch` permits a source in the target's parent subtree; `self`, `global`, and explicit allowlists retain the exact registry semantics. There is no inferred authorization from ownership, subscriptions or observed communication. The permission matrix does NOT establish an actual subscription, class contract compatibility, available recipient intent or executed event. Authorization projection is independently bounded at 12,000 records and marks truncation.

The Runtime Explorer consumes a validated, independently caller-authorized DTO and never independently implements permission rules. Declared Architecture shows the registered domain hierarchy and visible classes. Live Runtime retains the same hierarchy and shows visible Alive instances, refreshed on Explorer activation or explicit Refresh; **push-based automatic updates are not implemented**. The left-to-right tree uses compact component-type icons and separate domain nodes, without conflating permission overlays and hierarchical edges. Selected component authorization is directional; the all-permissions control aggregates permitted records by domain to reduce clutter.

### Class-declared ownership

A component's static class declaration MAY include `ownership: {children: ["kuinu.demo.ChildClass", ...]}`. Each child is a registered, fully qualified Orchestrator, InteractionComponent or Workspace class, not a runtime instance name or domain grouping. This declaration expresses **possible intended ownership**, never an instruction to instantiate, a communication subscription or proof that a runtime child currently exists. The registry validates the plain-data declaration and rejects malformed, duplicated or unresolved class references during application domain-model loading. References may cross domains when registered; both endpoints must still be independently authorized for structural discovery. Several declaring classes may name the same child, and class recursion is allowed (runtime ownership cycles remain invalid). Only classes with authoritative declarations produce class-level edges; missing/static-unresolvable UI composition is not inferred.

The authorized structural DTO distinguishes `declaredOwns` (class→class) from `owns` (actual live instance→instance) and `instanceOf` (live instance→registered class). Authorized class edges can be returned without instantiating a child. The registry filters both endpoints with the caller-bound `discovery.structure` policy, and each mode consumes only its corresponding edge kind. The Explorer renders a class once per distinct authorized ownership path, terminates repeated ancestor classes and explicitly reports its 1000-path display bound; structural discovery itself remains bounded independently. This does not expand semantic `discovery.read`, subscriptions, execution, or access to private objects.

Current native JavaScript implementation exposes `Orchestrator.discoverStructure({limit})` through Kuinu's caller-bound Gate to the trusted Module Registry. The returned read-only structural DTO has `revision`, `nodes`, `edges`, `total`, `limit`, `truncated`, `complete`. Nodes are registered component classes and currently Alive instances; relationships are explicit `instanceOf` and `owns` with both endpoints authorized. Defaults: 500 records; maximum 2000 records; excess is explicitly incomplete. No raw registry records, contract payloads, semantic descriptions, instance references or execution capabilities are returned. This is observation, not behavioral intent or semantic discovery.


- PROT-035 — Identity, ownership, domain authorization, subscription and contract compatibility are independent concepts.
- PROT-036 — Identity MUST be verified; domain authorization defines permitted communication; subscriptions establish intended communication.
- PROT-037 — Compatibility is intent-specific and layer-aware. Convenience mechanisms MUST resolve to explicit intent sets without bypassing authorization or compatibility. REQ-007 tracks consolidation and inspection.
- PROT-038 — Automatic owner subscriptions do not grant unrestricted communication. Class subscriptions do not transfer ownership.
- PROT-039 — Class and instance subscriptions MUST preserve recipient sovereignty and explicit recipient resolution.

Current Messenger uses instance identity/token verification, registry declarations, domain authorization, instance subscriptions and class subscriptions. Class subscription declarations require explicit intents and endpoint authority. Automatic instantiation connections are constrained to owned endpoints. Exact matching, lifecycle and compatibility edge cases require further runtime audit.

### Framework destruction interface

The current Orchestrator layer capability exposes destroyOwnedInstance(entity) and destructionStatus(entity), both asynchronous Gate calls. The actual owner is derived from the authenticated caller, not supplied by application code. Acceptance returns {outcome: "accepted", state: ...}; it does not await cleanup. Status returns {state: ...}, with error on DestructionFailed. Lifecycle states are Alive, Destroying, Destroyed, DestructionFailed and InitializationFailed (registration rollback). Retain the instance reference for status queries after registry removal. Do not await cleanup from an action whose settlement is required for destruction. This interface is independent of application state machines and intent contracts. IC layer helpers now expose the same destruction and status capabilities. IC removeUIcomponent({version, id}) requests destruction and removes the corresponding UI declaration; reorderOwnedChildren({parent, children}) reorders materialized owned siblings without transferring ownership. Runtime verification is pending.

## 11. Communication across composition boundaries

- PROT-040 — Structural composition and ownership do not determine the exclusive communication path. Authorized class-based and instance-specific subscriptions permit direct communication across composition boundaries.
- PROT-041 — No separate proxy abstraction is required. Actual behavioral interpretation and emission of another intent remain ordinary component behavior.
- PROT-042 — Structural accommodation MUST NOT confer additional authority.

### Verified source example: demo navigation

Source: public/kuinuCore/kuinuWidgets/navigation/NavigationInteractionComponent.js, NavItem.js; public/kuinuCore/Collection.js; public/domains/webPage/orchestrators/EntryOrchestrator.js.

1. EntryOrchestrator instantiates NavigationInteractionComponent with menu items supplied through its input contract.
2. NavigationInteractionComponent declares two class subscriptions in its initialization:
   - NavigationInteractionComponent → NavItem: activate, inactivate.
   - NavItem → NavigationInteractionComponent: itemClick.
3. Navigation's UI definition declares a Collection with className NavItem and idField id. Collection creates the individual item instances. Collection's own inbound and outbound intent contracts are empty.
4. EntryOrchestrator explicitly subscribes to NavigationInteractionComponent's event intent and presents Navigation in EntryWorkspace's header.
5. On click, NavItem explicitly addresses its NavigationInteractionComponent ancestor with itemClick. Messenger resolves the authorized class relationship. Collection does not receive or retransmit this intent.
6. Navigation maps itemClick to its action, sends activate to the clicked item and inactivate to other items, and emits its own event to its owner.
7. EntryOrchestrator maps event to navigate and coordinates presentation.

```js
await this.#interactionComponent.subscribe({
    sender: {
        className: "NavItem",
        domain: "kuinu.widgets.navigation"
    },
    recipient: {
        className: "NavigationInteractionComponent",
        domain: "kuinu.widgets.navigation"
    },
    intents: ["itemClick"]
})
```

```text
Ownership:      EntryOrchestrator → Navigation → Collection → NavItem
Communication: NavItem → Navigation (itemClick)
               Navigation → NavItem (activate/inactivate)
               Navigation → EntryOrchestrator (event)
```

The example is verified against source, not an instrumented runtime trace. Navigation's event is a new behavioral output, not transparent forwarding. The current NavItem payload includes an extra test field (miiiieh); this is not normative protocol syntax. UI event handlers that directly emit intents require review against PROT-017; this specification does not silently declare existing code compliant.

## 12. Protocol and runtime

- PROT-043 — The protocol defines declarations, semantics and behavioral guarantees independently of implementation language.
- PROT-044 — Runtime mechanisms enforce the protocol; their class names, storage and algorithms are not themselves protocol requirements.
- PROT-045 — Human and agent interaction are subject to the same declared contracts, authorization and permitted behavior.
- PROT-046 — Planned extensions MUST be identified separately from current capabilities. Documentation MUST NOT imply implementation or conformance without evidence.

## Conformance and open work

The fourteen agreed protocol decisions are consolidated above. Future work is tracked in REQ-001 through REQ-007. Source reviews 01–09 and their subsequent corrections are recorded in CURRENT_STATE.md. Remaining integration verification and known limitations are tracked there and in RUNTIME.md. No runtime changes are implied by this specification. RUNTIME.md should record verified implementation details and discrepancies; DECISIONS.md should preserve rationale and superseded concepts.

## Explicit styleset resolution

A style declaration is an array of `{when, style}` records. Zero matches resolves to an empty set; exactly one match selects that complete set; multiple matches reject. No implicit precedence or cumulative merge. Resolve dynamic style values and visibility before synchronously applying declaration-owned properties; remove obsolete properties. Framework presentation visibility is independent of declared appearance.


## Backend service response semantics
Backend scalar parameter declarations are required unless `optional: true` with explicit `defaultValue`; omission uses that default, while explicit null is a value and must match its declared type. Defaults are checked when used. Backend policy denial bodies require a nonempty string `error`. In frontend API configured response handling, matching response rules may emit intents but do not convert non-success HTTP responses into successful service results; the rejection exposes status and parsed body if rule execution and parsing complete. Successful results are transformed and validated against the service contract. HTTP status and Kuinu intent/action outcomes are distinct.

## 13. Package 6 presentation and settings

- Named presentation declarations associate a stable component reference, Workspace reference, named target and explicit intent with the declaring functional layer.
- Workspace owns presentation admission. Supported policies are `coexist`, `replace` and `stay`; priority is a presentation parameter. Equal priorities resolve by newest presentation sequence.
- Presentation does not instantiate, destroy, reinitialize or transfer ownership of components. Withdraw and relocation change presentation relationships only.
- Workspace settings are authoritative and local to each Workspace instance. Effective settings combine explicitly established underlying Workspace layers by nearest-layer precedence. Values are complete setting values; objects are not recursively merged.
- Runtime `updateSettings` and `removeSettings` services preserve unrelated local values and declarative baselines. Removal reveals an underlying value or removes the local override when none exists.
- InteractionComponents access their effective presentation Workspace context on render through the protected `settingsContext()` and `setting(name)` APIs. Consumers may not mutate authoritative settings.
