> Historical baseline (8 December 2026). Superseded by [Architecture](../ARCHITECTURE.md), [Protocol](../PROTOCOL.md), [Runtime](../RUNTIME.md), [Current State](../CURRENT_STATE.md) and [Requirements](../REQUIREMENTS.md). Not authoritative for current development.

# Kuinu Nadira — architectural baseline

Consolidated 8 December 2026, feature/api-intent-contract. This is the agreed architectural direction and current implementation baseline, not a claim that every invariant has been exhaustively tested. See [roadmap](NADIRA-ROADMAP.md) for open work.

## Principles

Native JavaScript, no required npm/build pipeline. Explicit, declarative, deterministic composition. Separate what a component promises from how it fulfills that promise. No implicit naming conventions for business actions. Domain authorization, communication relationships and runtime execution are distinct concerns. Prefer ordinary components over framework special cases.

## Roles and ownership

- Kuinu bootstraps the application, resolves modules, creates entities and coordinates framework services through Gate.
- Orchestrator owns business flow, API access, state and presentation requests; it fulfills the contracts of its root interaction components.
- InteractionComponent (IC) owns deterministic interaction and composition, not backend access. It may own other ICs, including collections.
- API encapsulates backend services, transport, response transformations and declared outbound intents.
- Workspace owns presentation slots and policies, not business logic or Messenger routing.
- ModuleRegistry owns class identity, domain policy and live instance registration.
- Messenger owns verified intent routing and subscriptions; Gate provides restricted service access; ContractHandler and DataResolver handle data fulfillment and resolution.

Ownership is an actual instance relationship, not a visual DOM relationship. Collection is an ordinary IC: it owns its items, does not forfeit ownership and does not proxy their intents.

## Protocol: declaration versus definition

Classes publish an own static declaration. ModuleRegistry snapshots declarations into immutable, serializable, per-layer metadata. Inheritance preserves separate layers; no implicit deep merge. Each implemented layer has an explicit layer identifier matching its declaration. Executable functions belong in the instance definition, not static metadata.

Illustrative IC declaration:

```js
static declaration = {
    layer: "MyComponent",
    semantics: {description: "A selectable item"},
    dataContract: {
        input: {value: {}, binding: {}, callback: {}},
        output: {value: {}, binding: {}, callback: {}}
    },
    intentContract: {
        inbound: {activate: {}},
        outbound: {itemClick: {}}
    }
}
```

IC and Orchestrator use data and intent contracts; API uses serviceContract and outbound intentContract. Presentation and settings contracts are reserved/recognized metadata where applicable; their full runtime behavior is future work. Semantics describes meaning, not authorization. The instance definition contains dataModel, stateMachine, intentMapping, UIdefinition, outputFulfillment or serviceDefinition as appropriate. Legacy instance contract declarations are no longer the intended protocol.

Data contracts distinguish values, bindings and callbacks. Output fulfillment supplies executable behavior separately from the declared interface. Data resolution supports seed, resolve, relay and derive; collections supply scoped item fulfillment. Runtime type/schema validation is not yet comprehensive.

## Intent routing

Intent names are external promises; actions are internal state-machine operations. Explicit inbound intentMapping selects an action by instance selector, then class selector, then generic rule. No match means ignore; no implicit intent-name-to-action fallback. Messenger provides verified sender identity separately from the payload. State machines decide whether the mapped action is allowed in the current state.

Class identity is the registered domain plus class name, not a caller-supplied assertion. Instance identity is verified by private tokens. Domain policy determines whether communication is allowed; subscription determines whether a permitted relationship is actually established. Dispatch checks identity, declared outbound/inbound intent, subscription and domain authorization. Compatibility checks match intent names and layers, and the protocol-response branch adds optional result compatibility checks described below; full payload schema validation remains open.

### Subscription model

| Relationship | Mechanism |
| --- | --- |
| Child to direct owner | Automatic intersection of compatible contracts, subject to domain authorization |
| Owner to direct child | Explicit instance subscription, preferably at instantiation |
| Ancestor/descendant across ownership levels | Explicit class subscription, valid only within actual ownership hierarchy |
| Siblings | Explicit instance connection established by their owner |
| Other relationships | Explicit authorized connection where supported; no implicit access |

Automatic subscriptions with no authorized compatible intents establish no connection. Instance subscriptions merge and deduplicate by intent and source/target layer. Class subscriptions are app-lifetime declarations, validated against registry metadata without requiring live representatives. They do not connect unrelated instances of the same classes.

```js
await this.#orchestrator.instantiateOrchestrator({
    id: "AuthOrchestrator",
    className: "AuthOrchestrator",
    domain: "kuinu.demo",
    subscriptions: {outbound: ["activate"]}
})
```

Outbound is relative to the owner. IC UI definitions also accept subscriptions. For child-to-sibling connections, the existing array of {recipient, intents} is supported; the object form uses connections alongside outbound. Standalone subscribe remains available for dynamic relationships. Current factory wiring completes subscriptions after internal initialization and before returning the instance; initialization-time emissions are an open lifecycle issue.

### Navigation example

NavigationInteractionComponent declares class subscriptions in both directions with NavItem (itemClick upward, activate/inactivate downward). NavItem sends itemClick using an ancestor selector containing className and domain. Messenger resolves the nearest matching actual ancestor and performs ordinary dispatch checks. Navigation addresses the selected item and other items directly. Collection has no navigation-specific knowledge. Class subscriptions must not leak across independent navigation trees.

## Lifecycle and presentation

IC activation initializes layer state machines, Messenger and contract handling, then awaits optional onInitialize hooks in layer order. onRender is separate. State transitions are explicit; initialAction is not currently an automatically executed action. Workspace handles placement and presentation policies; ICs own their shells and responsive rendering. Reparenting should not require rerendering. Breakpoint changes are handled separately from business state.

## API and authentication

API serviceContract declares parameters and outbound intent promises; serviceDefinition implements endpoints, methods, rules and transformations. Response rules must reference declared outbound intents. Orchestrators own API instances and coordinate authentication/retry behavior. The demo explicitly connects TestAPI accessDenied to AuthOrchestrator at instantiation. Production session expiry, credential validation and retry handling remain open. Password verification belongs in PHP using password hashes; never store plaintext passwords.

## Verification status

The user confirmed the NavItem click flow works on 8 December 2026 after proxy removal and subscription consolidation. This is a smoke test, not full regression evidence. Independent navigation trees, automatic direct-owner delivery, authorization failures, lifecycle cleanup, nested collections, inheritance and Kindergruppe integration still need explicit verification.

## Nadira release scope update — 8 December 2026

Workspace settings and dynamic enums are the final functional extensions for Nadira. Session handling is deferred to Kindergruppe; agent gateway, structured presentation and persistence are later releases.

Implemented: Workspace settings are immutable recursive merges of parent Workspace settings and local settings supplied through instantiateWorkspace. IC and Orchestrator protected setting(name) checks the layer settingsContract. IC reads the nearest presentation Workspace through its parent chain. SettingsDemo in the demo footer exercises inherited color and local fontSize.

Implemented: static dataContract entries may contain enum arrays or enum: {resolve: "resolverName"}. Instance enumResolvers contains async or synchronous functions. Protected enumOptions({direction,type,name,context}) resolves options; validateEnum({direction,type,name,value,context}) re-resolves and checks membership. Defaults are input/value. Validation is explicit at the call site, not yet automatically enforced by all data/intent/API execution paths. Resolver context is supplied by the caller. SettingsDemo exercises output enum discovery and validation. Browser smoke testing, reparenting behavior, invalid-value tests and release hardening remain outstanding.


## Intent responses — protocol-response development branch

Awaited intent dispatch returns an execution envelope rather than a boolean. Internal lifecycle transitions retain their raw return values unless response reporting is explicitly requested.

| Outcome | Meaning |
| --- | --- |
| executed | Action completed; result contains its return value, if any. |
| ignored | No mapped or currently applicable action, or action already running. |
| accepted | Detached dispatch accepted; completion is not reported to the caller. |
| failed | Non-strict state-machine action threw; partial effects may remain. |

Context is diagnostic information, not an instruction to the sender. State-machine responses may include previousState, currentState and reason. Authorization, identity and result validation errors remain exceptions. Strict action sequences retain existing exception behavior for state-machine rejection and execution errors; an unmapped intent currently returns ignored even in strict mode. No retry, rollback or workflow-completion guarantee is implied.

Optional result declarations use the existing intent contract:

```js
intentContract: {
    inbound: {
        selectFood: {
            result: {dataType: "string", enum: ["Pizza", "Pasta", "Salad"]}
        }
    }
}
```

Outbound declarations may specify the expected result using the same syntax. Subscription checks compare declared result types, optionality, nullability, formats and static enum subsets. An outbound result expectation requires an inbound result declaration. Successful results are validated against both declarations using ContractHandler.validateValue. Optional undefined results and defaultValue: null follow existing value validation conventions. Dynamic enum resolvers are not integrated into intent result validation.

Detached dispatch returns accepted immediately after dispatch initiation; the recipient action is awaited internally and its result validated on completion. Detached exceptions are logged. This changes the former non-awaited state-machine execution timing.

executeActions retains its outer sequence array and strict execution policy. For instance: "all", each action returns an array of {recipientId, response} entries; unique targets return the response directly. No aggregate business outcome is inferred. Missing targets still throw.

### Verification and migration

Development branch only; no release tag or Kindergruppe migration. Source review found no direct dependency on the former boolean response in the inspected core, navigation and principal demo call sites. External applications and uninspected callers may require migration. Full browser/framework testing is pending; no automated regression tests were added at the user's request. Verify existing navigation, lifecycle, inheritance, nested collections, API/authentication, strict sequences, detached timing, result validation and class/instance subscriptions before release. In particular, verify failure context and lifecycle callback exceptions, and check that custom Messenger recipients return valid envelopes.
