import { InteractionComponent } from "kuinu/InteractionComponent.js"

export class BlueprintProjectionIC extends InteractionComponent {
    static declaration = {
        identity: {id: "BlueprintProjectionIC", name: "Blueprint Projection", type: "InteractionComponent"},
        semantics: {
            purpose: "Project the canonical Engineering Approach Blueprint",
            description: "Renders the pizza subsystem projection and complete source Blueprint supplied through its public input contract."
        },
        layer: {
            dataContract: {
                input: {
                    value: {},
                    binding: {
                        blueprint: {dataType: "object", optional: true, nullable: true, defaultValue: null},
                        active: {dataType: "boolean"}
                    },
                    callback: {}
                },
                output: {value: {}, binding: {}, callback: {}}
            },
            intentContract: {inbound: {refreshProjection: {}}, outbound: {}},
            intentMapping: {inbound: {refreshProjection: [{action: "refreshProjection"}]}},
            dataModel: {
                blueprint: {dataType: "object", optional: true, nullable: true, resolve: [{method: "binding", source: "blueprint"}]},
                active: {dataType: "boolean", resolve: [{method: "binding", source: "active"}]}
            },
            stateMachine: {
                defaultState: "Available",
                rules: {Available: {definition: {id: 0, priority: 0}, actions: {refreshProjection: {action: "refreshProjection"}}}}
            }
        }
    }

    #interactionComponent = this.defineInteractionComponent({
        layer: BlueprintProjectionIC.declaration.identity.id,
        UIdefinition: () => ({default: {
            projection: {
                parent: this,
                className: "FabElement",
                parameters: {tag: "section", innerHTML: async () => await this.#markup()},
                style: [{when: {}, style: {display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "14px", width: "100%", minWidth: "0"}}]
            }
        }}),
        actions: {
            refreshProjection: async () => await this.#interactionComponent.refreshInteractionComponent("projection")
        }
    })

    async #markup() {
        if (!(await this.#interactionComponent.data("active"))) return ""
        const blueprint = await this.#interactionComponent.data("blueprint")
        const participantIds = new Set(["PizzaOrderingOrchestrator"])
        const structuralEdges = (blueprint.relationships ?? []).filter(relationship =>
            relationship.kind === "composition" || relationship.kind === "ownership"
        )
        let expanded = true
        while (expanded) {
            expanded = false
            for (const relationship of structuralEdges) {
                if (participantIds.has(relationship.source) && !participantIds.has(relationship.target)) {
                    participantIds.add(relationship.target)
                    expanded = true
                }
            }
        }
        const participants = (blueprint.participants ?? []).filter(participant => participantIds.has(participant.id))
        const relationships = (blueprint.relationships ?? []).filter(relationship =>
            participantIds.has(relationship.source) && participantIds.has(relationship.target)
        )
        const workflows = (blueprint.workflows ?? []).filter(workflow =>
            workflow.requirements?.some(requirement => /^R\d/.test(requirement))
        )
        const statuses = ["approved", "proposed", "open"]
        const statusLabel = status => `<span style="display:inline-block;padding:3px 8px;border-radius:12px;background:${status === "approved" ? "#e5ecd3" : status === "open" ? "#f8e9d8" : "#e7f0f8"};font-size:12px;font-weight:700">${this.#escape(status)}</span>`
        const participantMarkup = participants.map(participant => `<details style="min-width:0;padding:10px 12px;border:0;border-top:1px solid #dfe3da;background:transparent">
            <summary style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;cursor:pointer"><strong>${this.#escape(participant.id)}</strong>${statusLabel(participant.status)}</summary>
            <p class="kuinu-page-flow" style="margin:10px 0">${this.#escape(participant.responsibility)}</p>
            <pre style="min-width:0;max-width:100%;box-sizing:border-box;overflow:auto;overflow-wrap:anywhere;max-height:320px;margin:0;padding:12px;border-radius:5px;background:#151713;color:#edf2e8;white-space:pre-wrap">${this.#escape(JSON.stringify(participant.declaration ?? {identity: {id: participant.id}}, null, 2))}</pre>
        </details>`).join("")
        const relationshipMarkup = relationships.map(relationship => `<li><code>${this.#escape(relationship.source)}</code> → <code>${this.#escape(relationship.target)}</code> <span>(${this.#escape(relationship.kind)}, ${this.#escape(relationship.status)})</span></li>`).join("")
        const workflowMarkup = workflows.map(workflow => `<details style="padding:10px 12px;border:0;border-top:1px solid #dfe3da;background:transparent">
            <summary style="cursor:pointer"><strong>${this.#escape(workflow.id)}</strong> — ${this.#escape(workflow.trigger)} ${statusLabel(workflow.status)}</summary>
            <ol style="display:grid;gap:6px;padding-left:22px">${workflow.steps.map(step => `<li><strong>${this.#escape(step.participant)}</strong>: ${this.#escape(step.behavior)}</li>`).join("")}</ol>
        </details>`).join("")
        const decisionMarkup = (blueprint.decisions ?? []).filter(decision => decision.id.startsWith("P-")).map(decision => `<li>${statusLabel(decision.status)} <span>${this.#escape(decision.description)}</span></li>`).join("")
        const rawBlueprint = this.#escape(JSON.stringify(blueprint, null, 2))
        const legend = statuses.map(status => `${statusLabel(status)} <span>${this.#escape(status)}</span>`).join("")

        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong>Design status:</strong>${legend}</div>
            <section style="display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:9px"><h2 class="kuinu-page-subtitle" style="margin:0">Pizza subsystem participants</h2>${participantMarkup}</section>
            <section style="display:grid;grid-template-columns:minmax(0,1fr);min-width:0;overflow-wrap:anywhere;gap:8px"><h2 class="kuinu-page-subtitle" style="margin:0">Declared relationships</h2><ul style="display:grid;gap:7px;margin:0;padding-left:22px">${relationshipMarkup}</ul></section>
            <section style="display:grid;grid-template-columns:minmax(0,1fr);min-width:0;overflow-wrap:anywhere;gap:8px"><h2 class="kuinu-page-subtitle" style="margin:0">Functional workflows</h2>${workflowMarkup}</section>
            <section style="display:grid;grid-template-columns:minmax(0,1fr);min-width:0;overflow-wrap:anywhere;gap:8px"><h2 class="kuinu-page-subtitle" style="margin:0">Decisions</h2><ul style="display:grid;gap:8px;margin:0;padding-left:20px">${decisionMarkup}</ul></section>
            <details style="min-width:0;padding:12px;border:1px solid #dfe3da;border-radius:7px;background:#fff"><summary style="cursor:pointer;font-weight:700">Full consolidated canonical Blueprint JSON</summary><pre style="min-width:0;max-width:100%;box-sizing:border-box;overflow:auto;overflow-wrap:anywhere;max-height:600px;margin:12px 0 0;padding:14px;border-radius:5px;background:#151713;color:#edf2e8;white-space:pre-wrap">${rawBlueprint}</pre></details>`
    }

    #escape(value) {
        return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
}
