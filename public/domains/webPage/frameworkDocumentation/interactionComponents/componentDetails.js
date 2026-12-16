// Generated from repository component documentation and normative references. Regenerate with scripts/generate-component-details.mjs.
export const componentDetails = {
  "Orchestrator": {
    "components": [
      {
        "name": "Orchestrator",
        "file": "public/kuinuCore/Orchestrator.js",
        "purpose": "Headless workflow controller coordinating application behavior, data flow and owned components.",
        "responsibilities": [
          "Define and validate layer-specific workflow declarations",
          "Execute behavioral state machines and map inbound intents to actions",
          "Instantiate owned Orchestrators, ICs, APIs and Workspaces",
          "Coordinate API calls, contract fulfillment and presentation requests",
          "Notify Workspaces of priority changes"
        ],
        "interfaces": [
          "Kuinu via Gate: instance creation, registry lookup and destruction",
          "Messenger: authorized intent dispatch and reception",
          "StateMachine: behavioral execution",
          "ContractHandler and DataResolver: contract fulfillment and data resolution",
          "Workspace: presentation claims and priority refresh",
          "API: service execution",
          "RuntimeConstraints: settings and enum validation"
        ],
        "architecturalContext": "Owns business workflow rather than DOM rendering. Workspace decides presentation admission; ICs own interaction behavior. Ownership and presentation remain distinct.",
        "internalStructure": [
          "Layer definitions and protected capabilities",
          "Instance and layer state machines",
          "Messenger and contract initialization",
          "Factory and lookup helpers",
          "API data access and legacy cache",
          "Presentation claim construction and priority notification"
        ]
      }
    ]
  },
  "InteractionComponent": {
    "components": [
      {
        "name": "InteractionComponent",
        "file": "public/kuinuCore/InteractionComponent.js",
        "purpose": "Reusable interaction layer defining local behavior, data requirements and composition of visual or modality-independent interaction.",
        "responsibilities": [
          "Declare layer-specific interaction behavior",
          "Resolve input data and expose output fulfillment",
          "Compose and refresh owned UI components",
          "Map incoming intents to local actions and send outgoing intents",
          "Expose owner-authorized child removal and ordering capabilities"
        ],
        "interfaces": [
          "FabElement: inherited visual shell and rendering lifecycle",
          "Kuinu via Gate: creation, lookup, destruction and ordering",
          "Messenger: intent exchange",
          "StateMachine: local behavior",
          "ContractHandler and DataResolver: data and fulfillment",
          "RuntimeConstraints: settings and enums",
          "Owner: input fulfillment"
        ],
        "architecturalContext": "Owns interaction logic, not application business workflow or direct API access. Structural parent and owner need not coincide. Visual implementation currently inherits FabElement.",
        "internalStructure": [
          "Layer definitions and protected APIs",
          "Class declaration and contract accessors",
          "Child registration and lookup",
          "Behavioral state machines and intent mapping",
          "Versioned UI definitions and render pipeline"
        ]
      }
    ]
  },
  "Workspace": {
    "components": [
      {
        "name": "Workspace",
        "file": "public/kuinuCore/Workspace.js",
        "purpose": "Visual presentation context providing slots, settings and policy-based admission of components.",
        "responsibilities": [
          "Materialize layout slots",
          "Accept authorized presentation claims",
          "Resolve visibility, priority, capacity and policy conflicts",
          "Serialize presentation changes and attempt recovery after failures",
          "Expose contextual settings and prepare structural disposal"
        ],
        "interfaces": [
          "FabElement: shell and structural representation",
          "Orchestrator via Gate: claims and priority refresh",
          "Kuinu via Gate: slot creation, materialization, movement and cleanup",
          "PresentationResolver: admission decisions",
          "RuntimeConstraints: settings merge"
        ],
        "architecturalContext": "Controls presentation rather than business behavior or component ownership. Hide and withdrawal do not destroy instances. Recovery is best effort; native modal behavior requires integration verification.",
        "internalStructure": [
          "Slot configuration and presentation records",
          "Gate service declarations",
          "Settings accessors",
          "Serialized presentation queue",
          "Resolution and claim handling",
          "Disposal preparation and release"
        ]
      }
    ]
  },
  "API": {
    "components": [
      {
        "name": "API",
        "file": "public/kuinuCore/API.js",
        "purpose": "Frontend service adapter connecting declared application services to external HTTP endpoints.",
        "responsibilities": [
          "Validate service definitions against class contracts",
          "Validate request arguments and successful results",
          "Construct and execute HTTP requests",
          "Parse and transform configured responses",
          "Execute declared outbound intent rules while preserving HTTP failure semantics"
        ],
        "interfaces": [
          "Orchestrator: service invocation",
          "Gate and Kuinu: runtime connection",
          "Messenger: outbound intent actions",
          "ContractHandler: value validation",
          "External HTTP endpoint: request and response"
        ],
        "architecturalContext": "Owns technical service access rather than business workflow or UI. HTTP failure and intent outcomes are distinct. Legacy getData and registerService capabilities are incomplete.",
        "internalStructure": [
          "Single-layer declaration and definition validation",
          "Gate and Messenger initialization",
          "Service lookup and value validation",
          "Fetch pipeline",
          "Response rule evaluation and transformation"
        ]
      }
    ]
  },
  "Collection": {
    "components": [
      {
        "name": "Collection",
        "file": "public/kuinuCore/Collection.js",
        "purpose": "Reusable InteractionComponent that reconciles a collection of child instances against declared item identities.",
        "responsibilities": [
          "Resolve item list, identifier field, child class and fulfillment",
          "Validate and normalize item identifiers",
          "Retain existing child instances and register new ones",
          "Request destruction of obsolete children and track pending removals",
          "Scope bindings and callbacks to raw item identifiers",
          "Reorder children and expose the current ordered collection"
        ],
        "interfaces": [
          "InteractionComponent: inherited layer capabilities and render hook",
          "Owner: className, idField, items and contractFulfillment inputs",
          "Child components: item-scoped fulfillment",
          "IC layer API: registerUIcomponent, removeUIcomponent, destructionStatus and reorderOwnedChildren",
          "Consumers: collectionItems output binding"
        ],
        "architecturalContext": "Ordinary IC without privileged framework access. Does not own application data. Retained children are not automatically refreshed by reconciliation. Partial successful changes are retained on failure. Real materialization and ordering require integration verification. Legacy muh output remains a placeholder.",
        "internalStructure": [
          "Static protocol declaration",
          "Layer definition and render hook",
          "Data model and output fulfillment",
          "Identity and retiring-item maps",
          "Scoped fulfillment helper",
          "Reconciliation algorithm",
          "Default and Rendered states",
          "Responsive inner shell"
        ]
      }
    ]
  },
  "FabElement": {
    "components": [
      {
        "name": "FabElement",
        "file": "public/kuinuCore/FabElement.js",
        "purpose": "Base visual representation for Kuinu elements, InteractionComponents and Workspaces, managing their DOM shells and responsive styling.",
        "responsibilities": [
          "Materialize a DOM shell and preserve it during refresh",
          "Resolve conditional stylesets and reconcile applied properties",
          "Serialize refresh and presentation visibility changes",
          "Manage structural parentage and shell ordering",
          "Register responsive and DOM event callbacks",
          "Release visual resources during destruction"
        ],
        "interfaces": [
          "Kuinu via Gate: materialization, responsive registration, structural movement and cleanup",
          "InteractionComponent and Workspace: inherited visual representation",
          "StateMachine: internal rendering lifecycle",
          "ModuleRegistry: lifecycle callback binding",
          "Browser DOM: shell, attributes, events and native dialogs"
        ],
        "architecturalContext": "Visual representation is separate from ownership and application behavior. Refresh is not rematerialization. Stylesets are exclusive rather than cumulative. Recovery does not guarantee DOM rollback; reusable dematerialization is deferred.",
        "internalStructure": [
          "Identity, owner and structural parent",
          "Internal rendering state machine",
          "Gate capabilities",
          "Shell and presentation parking state",
          "Serialized refresh queue",
          "Style resolution and reconciliation",
          "Responsive and event handling",
          "Resource release"
        ]
      }
    ]
  },
  "Widgets": {
    "reference": "The four fundamental current application roles are Orchestrator, InteractionComponent (IC), Workspace and API. Kuinu provides runtime and application lifecycle infrastructure. Collection is a composition mechanism; Widget is a reusable IC specialization; FabElement is a rendering primitive of the current implementation. Gate, Messenger and ModuleRegistry are runtime infrastructure. The Kuinu Protocol and Domain Model are cross-cutting specifications, not application roles.\n\n- ARCH-034 — Declarative IC composition is appropriate for coherent interaction groups, such as a selector, chart and summary. A dedicated Orchestrator is not required merely because several widgets interact.",
    "file": "docs/ARCHITECTURE.md",
    "components": [
      {
        "name": "PicElement",
        "file": "public/kuinuCore/kuinuWidgets/BasicWidgets.js",
        "purpose": "Display an owner-provided picture as a CSS background.",
        "responsibilities": [
          "Resolve picture path from value binding",
          "Derive CSS URL",
          "Compose a responsive picture shell"
        ],
        "interfaces": [
          "Owner: value binding",
          "InteractionComponent: layer behavior and data resolution",
          "BasicInteractionComponent: picture shell"
        ],
        "architecturalContext": "Display-only IC. Mobile styles omit backgroundImage; duplicate dataModel and UIdefinition keys currently resolve to their last declarations.",
        "internalStructure": [
          "Static contract",
          "Activation state machine",
          "Picture path and URL derivation",
          "Responsive child styles"
        ]
      },
      {
        "name": "TextElement",
        "file": "public/kuinuCore/kuinuWidgets/BasicWidgets.js",
        "purpose": "Render owner-provided text content inside a span.",
        "responsibilities": [
          "Resolve text from value binding",
          "Supply resolved content to child span",
          "Provide basic activation behavior"
        ],
        "interfaces": [
          "Owner: value binding",
          "InteractionComponent: layer capabilities",
          "BasicInteractionComponent: span with innerHTML"
        ],
        "architecturalContext": "Display-only IC. Uses innerHTML rather than escaped text; callers must provide trusted content.",
        "internalStructure": [
          "Static contract",
          "Text data model",
          "Span UI definition",
          "Activation state machine"
        ]
      }
    ]
  },
  "AIAgent": {
    "responsibilities": [
      "Interpret user goals and application context",
      "Discover and reason about exposed application capabilities using declared semantics",
      "Formulate action requests through the agentic interface",
      "Interpret execution results and adapt subsequent requests",
      "Operate within the same contracts, authorization and behavioral boundaries as human participants"
    ],
    "reference": "Agentic interaction is a modality, not a fifth fundamental role. The future generalized Interface may subsume Workspace's broader responsibility; this is an architectural direction, not an implemented replacement.\n\n- ARCH-041 — Presentation is not inherently visual. Visual, conversational and agentic interaction are modalities of the same application architecture.\n\n- ARCH-042 — Human and agentic participants are architecturally equivalent with respect to authority and behavioral boundaries. They MAY reason, formulate objectives and request actions independently.\n\n- ARCH-043 — Contracts, authorization and permitted behavior MUST be enforced regardless of request origin. Safeguards are a safety net against unintended or impermissible operations, not a judgment about participant competence or trustworthiness.\n\n- ARCH-044 — Agentic intelligence operates outside deterministic framework execution. Its requests MUST remain subject to that execution boundary. The agent reasons; an agentic interface exposes capabilities and translates interaction.",
    "file": "docs/ARCHITECTURE.md",
    "components": []
  },
  "DomainModel": {
    "reference": "- ARCH-005 — Authority: composition, reuse and discovery MUST NOT implicitly grant additional authority.\n\n- ARCH-006 — Communication: authorization and subscription MUST remain distinct.\n\n- ARCH-021 — The Domain Model defines permitted architectural relationships and communication. Reuse across domains MUST NOT implicitly extend authority.\n\n- ARCH-022 — Subscriptions establish intended communication relationships. Permission alone does not establish a subscription. Communication MUST satisfy applicable authorization and contract compatibility checks.",
    "file": "docs/ARCHITECTURE.md",
    "components": [
      {
        "name": "ModuleRegistry",
        "file": "public/kuinuCore/ModuleRegistry.js",
        "purpose": "Runtime authority for domain declarations, module metadata and live instance identity.",
        "responsibilities": [
          "Load and validate framework and application domain models",
          "Resolve classes and snapshot declarations",
          "Enforce domain access rules",
          "Register and locate owned instances",
          "Resolve intent targets and class subscription identities",
          "Remove destroyed or failed registrations"
        ],
        "interfaces": [
          "Kuinu via Gate: module resolution and instance registration",
          "Domain Model JSON and imported classes: declarations and access policies",
          "Messenger via runtime callbacks: intent authorization and target resolution",
          "InstanceLifecycle: ownership and admission records",
          "Gate, StateMachine, ContractHandler and FabElement: lifecycle binding"
        ],
        "architecturalContext": "Defines permitted domain relationships, not actual intent subscriptions. Ownership identity is separate from structural presentation. Registry removal alone is not resource cleanup.",
        "internalStructure": [
          "Domain tree and module indexes",
          "Declaration validation and snapshots",
          "Class loading and resolution",
          "Live identity and ownership indexes",
          "Authorization and target lookup",
          "Registration and removal paths"
        ]
      }
    ]
  },
  "KuinuProtocol": {
    "reference": "# Kuinu Protocol — Nadira\n\n**Nadira target redesign:** See [PROTOCOOOL.md](PROTOCOOOL.md) for approved AD-01–AD-14 and illustrative target declarations. Behavioral layer normalization and common entity knowledge resolution are implemented; API/Workspace composition and advanced learning/persistence remain outside this runtime baseline.\n\nStatus: agreed normative specification, with current JavaScript implementation notes. This document is not a completed runtime conformance audit. ARCHITECTURE.md defines the architectural foundations; REQUIREMENTS.md tracks extensions; RUNTIME.md will describe implementation mechanics.\n\nMUST and MUST NOT express normative rules; SHOULD expresses recommended practice. JavaScript examples illustrate the current implementation, not a restriction on future implementations.\n\n## 1. Layers and declarations\n\n- PROT-001 — A layer is an independently declared functional unit within a component instance. It does not acquire independent identity or ownership.\n- PROT-002 — A layer MAY use explicitly exposed capabilities of underlying layers. Inheritance MUST NOT implicitly merge or overwrite protocol declarations.\n- PROT-003 — Class declarations specify contracts and semantics; instance definitions implement their fulfillment and behavior. Contract structure MUST remain stable during an instance lifetime.\n- PROT-004 — Communication and contract resolution MUST identify the applicable layer unambiguously. Explicit layer selection is supported; defaults must be deterministic.\n\nCurrent JavaScript pattern: static declaration = {identity: {...}, semantics: {...}, layer: {stateMachine: {...}, dataContract: {...}, intentContract: {...}}}; instance definition via defineInteractionComponent or defineOrchestrator, referencing the stable identity ID. Every behavioral layer explicitly declares a state machine with a valid default state (AD-14). Service-only layers do not require a behavioral state machine; APIs prohibit behavioral state machines. Legacy string-layer declarations remain supported.\n\nEntity knowledge uses the common `{identity, semantics, properties, relations}`\nshape. Relationship type entities are ordinary concepts. `KnowledgeResolver`\nprovides authorized discovery, description and deterministic property\nresolution. It does not grant execution authority.\n\nThe same class may have one semantic identity and multiple domain-specific\nregistrations; different sources claiming the same identity are rejected.\nDiscovery exposes only registrations individually authorized for the caller.\nDuring framework-only bootstrap, a class whose qualified relationship target's\ndomain has not loaded remains registered, but its entity knowledge is unavailable\nand diagnosed as incomplete. Application-model loading revalidates the complete\ncatalog and rejects unresolved dependencies.\n\n## 2. Semantics\n\n- PROT-005 — Semantics describe purpose, user goals and guidance. They do not grant authority or substitute for formal contracts or state machine constraints.\n- PROT-006 — Distinguish contextual meaning from changing application facts. Availability, prices and other facts belong in data, services, enums or state, not duplicated semantic descriptions.\n- PROT-007 — Future dynamic semantic resolution MUST be explicitly declared, deterministic and descriptive, without mutating contracts. See REQ-001. Dynamic semantics are not asserted to be implemented.\n\n## 3. Data contracts\n\n- PROT-008 — Input and output contracts distinguish value, binding and callback. Values are supplied directly; bindings retrieve information on demand; callbacks delegate parameterized value-producing functionality.\n- PROT-009 — Bindings are read-only from the consumer perspective and do not imply automatic synchronization.\n- PROT-010 — Callbacks MUST NOT serve as behavioral command channels. Behavioral requests use intents. A callback's technical ability to cause side effects does not authorize that use.\n- PROT-011 — The owner fulfills input contracts; the component explicitly fulfills output contracts. Consumption does not transfer data authority.\n- PROT-012 — Runtime-resolved enums may vary their available values through declared resolvers without changing contract structure.\n\nCurrent declaration example:\n\n```js\ndataContract: {\n    input: {\n        value: { ovenName: {dataType: \"string\", defaultValue: \"Pizza oven\"} },\n        binding: { pizzaName: {dataType: \"string\"} },\n        callback: {}\n    },\n    output: {\n        value: {},\n        binding: { ovenState: {dataType: \"string\"} },\n        callback: {}\n    }\n}\n```\n\n## 4. Internal data model\n\n- PROT-013 — External input consumption MUST be declared and resolved through the internal data model, rather than directly accessing input fulfillment.\n- PROT-014 — Resolution dependencies and ordering MUST be explicit. The internal model SHOULD represent application-relevant data; private implementation attributes remain legitimate.\n- PROT-015 — Internal data is layer-private unless explicitly exposed. Neither data model declaration nor semantic discovery automatically grants external access.\n\nCurrent example:\n\n```js\ndataModel: () => ({\n    ovenName: {\n        dataType: \"string\",\n        resolve: [{method: \"value\", source: \"ovenName\"}],\n        default: \"Pizza oven\"\n    },\n    pizzaName: {\n        dataType: \"string\",\n        resolve: [{method: \"binding\", source: \"pizzaName\"}]\n    },\n    caption: {\n        dataType: \"string\",\n        resolve: [{\n            method: \"derive\",\n            source: \"ovenName\",\n            modifier: name => name + \" — ready\"\n        }]\n    }\n})\n```\n\n## 5. Intents and execution\n\n- PROT-016 — Inbound and outbound intent contracts declare communication capabilities, parameters and results where applicable. An intent is distinct from its recipient's internal action.\n  - An omitted parameter declaration leaves parameters unconstrained by the framework; the component retains responsibility for their interpretation and validation.\n  - An explicit empty `parameters: {}` declaration accepts no parameters. A nonempty declaration constrains permitted names, types and declared constraints; parameters are mandatory unless explicitly optional.\n  - Each declared endpoint contract MUST be enforced at dispatch. Where both endpoints declare parameters, subscription MUST establish compatibility; an unconstrained endpoint does not invalidate a subscription.\n  - Result declarations are likewise optional constraints; any declared result guarantee MUST be enforced. Where both endpoints declare results, subscription MUST establish compatibility; otherwise enforce the declared endpoint at runtime.\n  - Dynamic intent parameter constraints require further runtime integration; static constraints are the current implementation baseline.\n- PROT-017 — The recipient retains sovereignty over intent mapping and permitted execution. External behavioral actions of ICs and Orchestrators MUST pass through declared state-machine behavior.\n- PROT-018 — An inbound intent selects exactly one mapped action. Mapping alternatives are resolved by sender instance, then sender class, then unrestricted fallback; within each category the first matching declaration wins. An unmatched intent does not execute an action. Explicit action sequences belong to orchestration (such as executeActions), not inbound mapping. There is no implicit transaction, rollback or compensation.\n- PROT-019 — A valid negative business result is not an execution failure. Business interpretation and compensation require explicit behavior. Sequential action execution MUST stop on rejection or failure; already initiated parallel actions are not implicitly cancelled.\n- PROT-020 — Distinguish execution completed, rejected before permitted execution, and failed during execution or result validation. Invalid results MUST NOT be represented as successful execution.\n\nCurrent mapping example: intentMapping: {inbound: {bakingStarted: [{action: \"bakingStarted\"}]}}.\n\n### Subscription declarations\n\nSubscription declarations are named Messenger declarations, independent of\ndomain authorization and behavioral state availability. Their target may\nreference a named composition entry, an entity or an instance:\n\n```js\nsubscriptions: {\n    activateItems: {\n        target: {entity: \"ActiveInactiveItem\"},\n        scope: \"descendants\",\n        direction: \"outbound\",\n        intents: [\"activate\", \"inactivate\"]\n    }\n}\n```\n\nSupported scopes are `owned`, `descendants`, `instance` and `context`.\n`inbound` means eligible targets publish to the declaring subscriber;\n`outbound` means the declarer publishes to eligible targets. Both directions\nrequire independent declarations. Context participation must be explicit.\n\nLegacy instantiation and class subscription APIs remain compatibility inputs\nwhile declarative subscriptions migrate. Messenger exposes discovery through\n`discoverSubscriptions()` for authorized Orchestrators and\nInteractionComponents. The result distinguishes declarations, established\nrelationships and provenance.\n\nCurrent runtime response vocabulary: executed (with result and context), ignored (behavioral rejection, with reason/context), failed (execution failure), accepted (asynchronous dispatch, not completion). Certain invalid requests throw exceptions. These are implementation identifiers, not a claim that every failure path is normalized. A complete response-path audit remains necessary.\n\n## 6. State machines\n\n- PROT-021 — State machines define available actions, guards and transitions. Ordinary data attributes MUST NOT become a parallel behavioral authorization mechanism.\n- PROT-022 — A rejected guard MUST NOT initiate its transition. A successful action may complete the declared target transition.\n- PROT-023 — Failure after entering an intermediate state MUST NOT implicitly restore the source state or enter the success target. Explicit failure transitions are a future extension (REQ-004). Independent permitted concurrent actions may change state.\n- PROT-024 — No implicit rollback of side effects. A valid negative business result does not trigger failure recovery.\n\n### Capability exposure\n\nFunctional layers may declare `exposure`, keyed by stable capability name:\n\n```js\nexposure: {\n    createPizza: {\n        visual: true,\n        agentic: true,\n        intent: \"workflowAction\",\n        arguments: {workflow: \"supplier\", action: \"createPizza\"}\n    }\n}\n```\n\nThe default for agentic exposure is false. Exposure intersects with, but does\nnot replace, domain authorization, intent contract validation, subscriptions,\nguards and state-machine availability. Agentic discovery consumes the same\nauthorized entity knowledge and exposes no arbitrary methods or private API\ninstances. Execution uses named Messenger intents or the recipient's ordinary\nbehavioral route and returns the established structured execution outcome.\n\nCurrent StateMachine.js uses defaultState, rules, actions, guard, interState, target and action; duplicate running actions are prevented and revision checks prevent an older transition from overwriting a newer transition. Target static declarations store the machine structure, while instance fulfillment supplies named action and guard functions. Example:\n\n```js\nstateMachine: {\n    defaultState: \"Idle\",\n    rules: {\n        Idle: {\n            definition: {id: 0, priority: 0},\n            actions: {\n                bake: {\n                    interState: \"Baking\",\n                    target: \"Ready\",\n                    action: \"bake\"\n                }\n            }\n        },\n        Baking: {definition: {id: 1, priority: 0}, actions: {}},\n        Ready: {definition: {id: 2, priority: 0}, actions: {}}\n    }\n}\n```\n\n## 7. Settings\n\n- PROT-025 — Settings are contextual configuration, not an alternative application-data or behavioral command channel.\n- PROT-026 — Consumed settings MUST be explicitly declared and resolved transparently. Settings MUST NOT implicitly override contracts, authorization or permitted behavior.\n\nCurrent settingsContract declarations expose consumed settings to components; setting(name) and settingsContext() read resolved Workspace settings. Explicit underlying Workspaces provide cumulative effective settings with nearest-local precedence, and updateWorkspaceSettings/removeWorkspaceSettings authorize local changes or removal. Provenance is exposed only by the authoritative Workspace settings context.\n\n## 8. Presentation\n\n- PROT-027 — The Orchestrator determines presentation intent and constraints; the Workspace resolves presentation according to its capabilities and declared policies; the IC controls its internal representation.\n- PROT-028 — Presentation and structural accommodation MUST NOT transfer ownership.\n- PROT-029 — Unsupported presentation requests MUST NOT cause invented alternatives. Explicit fallback policies are a future extension (REQ-005).\n- PROT-030 — Presentation is modality-independent in principle. The current visual Workspace is an implementation; generalized Interface remains REQ-003.\n\nPresentation resolution considers visible claims only. Higher finite priority takes precedence; equal priority favors the most recent presentation sequence. Coexist admits the claim and continues resolution; Replace admits the claim and suppresses all lower-precedence claims, without excluding already admitted higher-precedence claims. Priority determines admission, not structural arrangement. Hidden claims and lifecycle-closing instances do not participate in priority evaluation.\n\nPresentation claims execute sequentially in declaration order. Each successful claim remains effective if a subsequent claim fails. A failed claim propagates its original error and prevents execution of subsequent claims. Workspace attempts to restore the failed claim's previous presentation record and reconcile placement; recovery is best effort, not a batch-wide transaction or implicit business compensation.\n\nWorkspace slots may declare capacity as a positive safe integer or Infinity. Omitted capacity defaults to one for native modal slots and Infinity for regular slots. Capacity limits admission in precedence order independently of Replace/Coexist; excess claims remain parked and eligible for later resolution. Structural order is not determined by priority.\n\nPresentation reveal is independent of replacement/coexistence policy: claim.reveal accepts \"OnComplete\" (default) or \"Progressive\". OnComplete keeps newly materializing compositions transparent and inert through awaited materialization and asynchronous reveal style reconciliation. Regular slots resolve admission before reveal; native modal slots await reveal before admitting the incoming claim and activating the dialog. Failed materialization or reveal propagates the original error; isolation and placement recovery are best effort. Destruction is a separate framework operation (see section 10); full transactionality and geometry stability remain open.\n\nState changes trigger asynchronous priority reevaluation of tracked Workspaces. Notification failures MUST NOT change the lifecycle action outcome or prevent notification of other Workspaces. Each Workspace serializes its own presentation operations and evaluates current priorities.\n\nCurrent example: requestPresentation({targetWorkspace: \"EntryWorkspace\", claims: [{id: \"NavigationInteractionComponent\", slot: \"header\", policy: \"Replace\"}]}).\n\n## 9. API services\n\n- PROT-031 — Class service contracts declare service capabilities, parameters and results; instance service definitions implement external invocation and response processing.\n- PROT-032 — APIs MAY recognize and communicate external conditions through declared intents. Business recovery and authentication workflows belong to Orchestrators.\n- PROT-033 — Technical recovery MUST be explicitly declared, bounded, observable and safe with respect to side effects. Declarative technical recovery is future REQ-006; no implicit retry guarantee is asserted.\n- PROT-034 — External technology and backend implementation are independent of the protocol. Backend security remains independently required.\n\nService contracts may declare a singular result using the same value declaration conventions as service parameters. Declared results are validated after response transformation (or against the raw response when no response configuration exists); omission does not impose a result constraint. Error-rule execution failure must not replace the original request exception.\n\nCurrent TestAPI.js uses serviceContract, defineAPI, serviceDefinition, URL/method/parameters and response rules, including a rule emitting accessDenied on a matching HTTP 401 response.\n\n## 10. Identity, authorization and subscriptions\n\n### Independent structural discovery\n\n`discovery.structure` is an authorization policy distinct from `discovery.read`, accepted on registered components and domains. Its value has the existing domain-access shape: `\"self\"`, `\"descendants\"`, `\"ancestors\"`, `\"branch\"`, `\"global\"`, or `{\"scope\":\"explicit\",\"domains\":[\"kuinu.demo\"]}`. An explicit component structural policy supersedes inherited domain policy. Otherwise the nearest enclosing domain structural policy takes precedence, then deny by default. The scope is evaluated with the authenticated caller's domain and the target component's registered domain. Existing semantic read policies, capabilities, and execution authority are unchanged.\n\n### Caller-authorized Domain Model projection\n\n`Orchestrator.discoverDomainModel({limit})` is a read-only, caller-bound operation routed through Kuinu's protected Gate to the authoritative ModuleRegistry. The registry checks the requesting instance's authenticated identity and Alive lifecycle; the caller cannot supply a substituted requester. Default and maximum projection limit: 2000 records. The DTO contains `revision: null` (no unauthorized mutation information), `limit`, `total`, `truncated`, `complete`, `authorizationTruncated`, `nodes`, `edges`, and `authorization`.\n\nNodes are registered domain identities (`kind: \"domain\"`, qualified `domain`, authorized parent ID and directly visible class/instance counts), registered class identities (`kind: \"class\"`, qualified `classId`, `componentType` and `domain`), and currently Alive runtime identities (`kind: \"instance\"`, authorized identity/name/class/type/domain). Domain nodes include authorized empty subdomains. Membership is represented only by `domainContains` and `domainMember` typed edges; neither implies ownership or execution. Domain visibility follows nearest enclosing `discovery.structure` policy, and component metadata also requires independent structural authorization. Endpoints that cannot both be shown are not linked, and hidden component records do not contribute to counts. Class records do not depend on instantiation, and live records reflect registered Alive instances at the time of discovery.\n\nAuthorization records are `{from, to, operation}`, with `operation` independently being `receiveIntents` or `instantiate`. They represent *possible domain authorization between structurally visible class endpoints or between currently visible instance endpoints*, evaluated exclusively by ModuleRegistry's existing access predicate and the registered target's `access` policy. Direction is source → target. A `descendants` policy permits a source in the target domain or its descendants; `ancestors` permits a source in the target domain or its ancestors; `branch` permits a source in the target's parent subtree; `self`, `global`, and explicit allowlists retain the exact registry semantics. There is no inferred authorization from ownership, subscriptions or observed communication. The permission matrix does NOT establish an actual subscription, class contract compatibility, available recipient intent or executed event. Authorization projection is independently bounded at 12,000 records and marks truncation.\n\nThe Runtime Explorer consumes a validated, independently caller-authorized DTO and never independently implements permission rules. Declared Architecture shows the registered domain hierarchy and visible classes. Live Runtime retains the same hierarchy and shows visible Alive instances, refreshed on Explorer activation or explicit Refresh; **push-based automatic updates are not implemented**. The left-to-right tree uses compact component-type icons and separate domain nodes, without conflating permission overlays and hierarchical edges. Selected component authorization is directional; the all-permissions control aggregates permitted records by domain to reduce clutter.\n\n### Class-declared ownership\n\nA component's static class declaration MAY include `ownership: {children: [\"kuinu.demo.ChildClass\", ...]}`. Each child is a registered, fully qualified Orchestrator, InteractionComponent or Workspace class, not a runtime instance name or domain grouping. This declaration expresses **possible intended ownership**, never an instruction to instantiate, a communication subscription or proof that a runtime child currently exists. The registry validates the plain-data declaration and rejects malformed, duplicated or unresolved class references during application domain-model loading. References may cross domains when registered; both endpoints must still be independently authorized for structural discovery. Several declaring classes may name the same child, and class recursion is allowed (runtime ownership cycles remain invalid). Only classes with authoritative declarations produce class-level edges; missing/static-unresolvable UI composition is not inferred.\n\nThe authorized structural DTO distinguishes `declaredOwns` (class→class) from `owns` (actual live instance→instance) and `instanceOf` (live instance→registered class). Authorized class edges can be returned without instantiating a child. The registry filters both endpoints with the caller-bound `discovery.structure` policy, and each mode consumes only its corresponding edge kind. The Explorer renders a class once per distinct authorized ownership path, terminates repeated ancestor classes and explicitly reports its 1000-path display bound; structural discovery itself remains bounded independently. This does not expand semantic `discovery.read`, subscriptions, execution, or access to private objects.\n\nCurrent native JavaScript implementation exposes `Orchestrator.discoverStructure({limit})` through Kuinu's caller-bound Gate to the trusted Module Registry. The returned read-only structural DTO has `revision`, `nodes`, `edges`, `total`, `limit`, `truncated`, `complete`. Nodes are registered component classes and currently Alive instances; relationships are explicit `instanceOf` and `owns` with both endpoints authorized. Defaults: 500 records; maximum 2000 records; excess is explicitly incomplete. No raw registry records, contract payloads, semantic descriptions, instance references or execution capabilities are returned. This is observation, not behavioral intent or semantic discovery.\n\n\n- PROT-035 — Identity, ownership, domain authorization, subscription and contract compatibility are independent concepts.\n- PROT-036 — Identity MUST be verified; domain authorization defines permitted communication; subscriptions establish intended communication.\n- PROT-037 — Compatibility is intent-specific and layer-aware. Convenience mechanisms MUST resolve to explicit intent sets without bypassing authorization or compatibility. REQ-007 tracks consolidation and inspection.\n- PROT-038 — Automatic owner subscriptions do not grant unrestricted communication. Class subscriptions do not transfer ownership.\n- PROT-039 — Class and instance subscriptions MUST preserve recipient sovereignty and explicit recipient resolution.\n\nCurrent Messenger uses instance identity/token verification, registry declarations, domain authorization, instance subscriptions and class subscriptions. Class subscription declarations require explicit intents and endpoint authority. Automatic instantiation connections are constrained to owned endpoints. Exact matching, lifecycle and compatibility edge cases require further runtime audit.\n\n### Framework destruction interface\n\nThe current Orchestrator layer capability exposes destroyOwnedInstance(entity) and destructionStatus(entity), both asynchronous Gate calls. The actual owner is derived from the authenticated caller, not supplied by application code. Acceptance returns {outcome: \"accepted\", state: ...}; it does not await cleanup. Status returns {state: ...}, with error on DestructionFailed. Lifecycle states are Alive, Destroying, Destroyed, DestructionFailed and InitializationFailed (registration rollback). Retain the instance reference for status queries after registry removal. Do not await cleanup from an action whose settlement is required for destruction. This interface is independent of application state machines and intent contracts. IC layer helpers now expose the same destruction and status capabilities. IC removeUIcomponent({version, id}) requests destruction and removes the corresponding UI declaration; reorderOwnedChildren({parent, children}) reorders materialized owned siblings without transferring ownership. Runtime verification is pending.\n\n## 11. Communication across composition boundaries\n\n- PROT-040 — Structural composition and ownership do not determine the exclusive communication path. Authorized class-based and instance-specific subscriptions permit direct communication across composition boundaries.\n- PROT-041 — No separate proxy abstraction is required. Actual behavioral interpretation and emission of another intent remain ordinary component behavior.\n- PROT-042 — Structural accommodation MUST NOT confer additional authority.\n\n### Verified source example: demo navigation\n\nSource: public/kuinuCore/kuinuWidgets/navigation/NavigationInteractionComponent.js, NavItem.js; public/kuinuCore/Collection.js; public/domains/webPage/orchestrators/EntryOrchestrator.js.\n\n1. EntryOrchestrator instantiates NavigationInteractionComponent with menu items supplied through its input contract.\n2. NavigationInteractionComponent declares two class subscriptions in its initialization:\n   - NavigationInteractionComponent → NavItem: activate, inactivate.\n   - NavItem → NavigationInteractionComponent: itemClick.\n3. Navigation's UI definition declares a Collection with className NavItem and idField id. Collection creates the individual item instances. Collection's own inbound and outbound intent contracts are empty.\n4. EntryOrchestrator explicitly subscribes to NavigationInteractionComponent's event intent and presents Navigation in EntryWorkspace's header.\n5. On click, NavItem explicitly addresses its NavigationInteractionComponent ancestor with itemClick. Messenger resolves the authorized class relationship. Collection does not receive or retransmit this intent.\n6. Navigation maps itemClick to its action, sends activate to the clicked item and inactivate to other items, and emits its own event to its owner.\n7. EntryOrchestrator maps event to navigate and coordinates presentation.\n\n```js\nawait this.#interactionComponent.subscribe({\n    sender: {\n        className: \"NavItem\",\n        domain: \"kuinu.widgets.navigation\"\n    },\n    recipient: {\n        className: \"NavigationInteractionComponent\",\n        domain: \"kuinu.widgets.navigation\"\n    },\n    intents: [\"itemClick\"]\n})\n```\n\n```text\nOwnership:      EntryOrchestrator → Navigation → Collection → NavItem\nCommunication: NavItem → Navigation (itemClick)\n               Navigation → NavItem (activate/inactivate)\n               Navigation → EntryOrchestrator (event)\n```\n\nThe example is verified against source, not an instrumented runtime trace. Navigation's event is a new behavioral output, not transparent forwarding. The current NavItem payload includes an extra test field (miiiieh); this is not normative protocol syntax. UI event handlers that directly emit intents require review against PROT-017; this specification does not silently declare existing code compliant.\n\n## 12. Protocol and runtime\n\n- PROT-043 — The protocol defines declarations, semantics and behavioral guarantees independently of implementation language.\n- PROT-044 — Runtime mechanisms enforce the protocol; their class names, storage and algorithms are not themselves protocol requirements.\n- PROT-045 — Human and agent interaction are subject to the same declared contracts, authorization and permitted behavior.\n- PROT-046 — Planned extensions MUST be identified separately from current capabilities. Documentation MUST NOT imply implementation or conformance without evidence.\n\n## Conformance and open work\n\nThe fourteen agreed protocol decisions are consolidated above. Future work is tracked in REQ-001 through REQ-007. Source reviews 01–09 and their subsequent corrections are recorded in CURRENT_STATE.md. Remaining integration verification and known limitations are tracked there and in RUNTIME.md. No runtime changes are implied by this specification. RUNTIME.md should record verified implementation details and discrepancies; DECISIONS.md should preserve rationale and superseded concepts.\n\n## Explicit styleset resolution\n\nA style declaration is an array of `{when, style}` records. Zero matches resolves to an empty set; exactly one match selects that complete set; multiple matches reject. No implicit precedence or cumulative merge. Resolve dynamic style values and visibility before synchronously applying declaration-owned properties; remove obsolete properties. Framework presentation visibility is independent of declared appearance.\n\n\n## Backend service response semantics\nBackend scalar parameter declarations are required unless `optional: true` with explicit `defaultValue`; omission uses that default, while explicit null is a value and must match its declared type. Defaults are checked when used. Backend policy denial bodies require a nonempty string `error`. In frontend API configured response handling, matching response rules may emit intents but do not convert non-success HTTP responses into successful service results; the rejection exposes status and parsed body if rule execution and parsing complete. Successful results are transformed and validated against the service contract. HTTP status and Kuinu intent/action outcomes are distinct.\n\n## 13. Package 6 presentation and settings\n\n- Named presentation declarations associate a stable component reference, Workspace reference, named target and explicit intent with the declaring functional layer.\n- Workspace owns presentation admission. Supported policies are `coexist`, `replace` and `stay`; priority is a presentation parameter. Equal priorities resolve by newest presentation sequence.\n- Presentation does not instantiate, destroy, reinitialize or transfer ownership of components. Withdraw and relocation change presentation relationships only.\n- Workspace settings are authoritative and local to each Workspace instance. Effective settings combine explicitly established underlying Workspace layers by nearest-layer precedence. Values are complete setting values; objects are not recursively merged.\n- Runtime `updateSettings` and `removeSettings` services preserve unrelated local values and declarative baselines. Removal reveals an underlying value or removes the local override when none exists.\n- InteractionComponents access their effective presentation Workspace context on render through the protected `settingsContext()` and `setting(name)` APIs. Consumers may not mutate authoritative settings.\n",
    "file": "docs/PROTOCOL.md",
    "components": []
  }
}
