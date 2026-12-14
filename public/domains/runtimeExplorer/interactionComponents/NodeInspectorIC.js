import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Metadata-only inspector; it never receives raw instances or registry objects. */
export class NodeInspectorIC extends InteractionComponent {
    static declaration = {
        identity: {
            id: "NodeInspectorIC",
            name: "Node Inspector IC",
            type: "InteractionComponent"
        },

        semantics: {
            "purpose": "Show authorized selected-node metadata with evidence provenance",
            "description": "Displays supplied selected-node metadata, relations, provenance and limitations, and requests inspection of related nodes.",
            "userGoal": "Understand a selected entity and navigate its authorized relationships.",
            "guidance": "Treat missing evidence as unknown; no raw runtime instances are exposed."
        },
        relations: {represents: ["kuinu.runtimeExplorer:evidenceInspection","kuinu.runtimeExplorer:semanticNetwork"],},

        layer: {
            intentContract: {inbound: {showDetails: {}}, outbound: {inspectNeighbor: {}}},

            intentMapping: ({
                inbound: {showDetails: [{action: "showDetails"}]}
            }),

            dataModel: ({}),

            stateMachine: ({
                defaultState: "Available",

                rules: {Available: {
                    definition: {id: 0, priority: -1},
                    actions: {showDetails: {action: "Available_showDetails"}}
                }}
            })
        }
    }
    #details = {status: "Select an authorized node"}
    #limitations = []
    #tab = "knowledge"
    #interactionComponent = this.defineInteractionComponent({
        layer: NodeInspectorIC.declaration.identity.id,

        UIdefinition: () => ({default: {
            panel: {parent: this, className: "FabElement",
                parameters: {tag: "span", innerHTML: () => this.#markup()},
                events: [{event:"click",function:async event=>{
                    if(event.target.closest("[data-semantic-tab]")) {
                        this.#tab=event.target.closest("[data-semantic-tab]").dataset.semanticTab
                        await this.#interactionComponent.refreshInteractionComponent("panel")
                    } else if(event.target.closest("[data-semantic-neighbor]")) {
                        await this.#interactionComponent.intent2Owner({type:"inspectNeighbor",intent:{nodeId:event.target.closest("[data-semantic-neighbor]").dataset.semanticNeighbor}})
                    } else if(event.target.closest("[data-semantic-copy]") && this.#details.semanticPayload) {
                        try {await navigator.clipboard.writeText(JSON.stringify(this.#details.semanticPayload,null,2))}
                        catch {event.target.textContent="Copy unavailable"}
                    }
                }}],
                style: [{when: {}, style: {display: "block", padding: "15px", backgroundColor: "#242A2C", color: "#E7F0F8",
                    borderRadius: "8px", border: "1px solid #394245", minWidth: "0", overflowWrap: "anywhere", fontSize: "13px"}}]}
        }}),

        actions: {
            Available_showDetails: async ({details, limitations}) => {
                this.#details = details ?? {status: "unavailable"}
                this.#limitations = Array.isArray(limitations) ? limitations : []
                await this.#interactionComponent.refreshInteractionComponent("panel")
            }
        }
    })
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const d=this.#details,payload=d.semanticPayload,esc=v=>this.#escape(v)
        const knowledge=payload?.node ?? d
        const label=id=>{try{return JSON.parse(id).at(-1).split(".").at(-1)}catch{return String(id??"Unknown")}}
        const name=d.name??d.classId?.split(".").at(-1)??label(d.id)
        const shapes={domain:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',concept:'<path d="M12 2 22 12 12 22 2 12Z"/>',domainCapability:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',layerCapability:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',orchestrator:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',interactionComponent:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',workspace:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M8 4v16"/>',fabElement:'<rect x="5" y="5" width="14" height="14" rx="2"/>',api:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',aiAgent:'<circle cx="12" cy="12" r="4"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6"/>',collection:'<rect x="3" y="3" width="13" height="13" rx="2"/><path d="M8 20h12V8"/>',instance:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="3"/>'}
        const icon='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#C7F000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[d.componentType]??shapes[d.kind]??'<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="12" cy="21" r="2"/><path d="m6 7 4 3m8-3-4 3m-2 5v4"/>')+'</svg>'
        const header='<div style="font-size:13px;letter-spacing:1.5px;color:#A9B6BA;font-weight:700;margin-bottom:16px">KNOWLEDGE INSPECTOR</div>'
        if(d.status)return header+'<div style="padding:24px 12px;background:#30383B;border-radius:8px;text-align:center;color:#A9B6BA">◎<p style="color:#D6DFE1!important;font-size:13px!important">'+esc(d.status)+'</p></div>'
        const tabs=[["knowledge","Knowledge"],["relations","Relations"],...(payload?[["ai","{ } AI"]]:[])].map(([id,title])=>'<button data-semantic-tab="'+id+'" style="flex:1;border:0;border-radius:5px;padding:8px 4px;font-size:13px!important;font-weight:600;cursor:pointer;background:'+(this.#tab===id?"#C7F000":"#394245")+';color:'+(this.#tab===id?"#172020":"#E7F0F8")+'">'+title+'</button>').join("")
        const fields=[["purpose","Purpose"],["description","Description"],["userGoal","User goal"],["guidance","Guidance"]].filter(([k])=>typeof d[k]==="string"&&d[k].trim()).map(([k,title])=>'<section style="background:#30383B;padding:12px;border-radius:8px;margin:10px 0"><div style="font-size:13px;font-weight:700;color:#A9B6BA;margin-bottom:6px">'+title+'</div><div style="line-height:1.55;color:#D6DFE1!important;font-size:13px!important">'+esc(d[k])+'</div></section>').join("")
        const properties=Object.entries(knowledge.properties ?? {}).map(([name,result])=>{
            const value=result?.status==="resolved"?String(result.value):"Unresolved"
            const origin=result?.provenance?.origin??"unknown"
            return '<div style="display:grid;grid-template-columns:minmax(0, 1fr);gap:4px;padding:9px 0;border-bottom:1px solid #394245;align-items:start"><span style="color:#D6DFE1!important;font-size:13px!important;font-weight:600;overflow-wrap:anywhere">'+esc(name)+'</span><span style="color:#C7F000!important;font-size:13px!important;line-height:1.45;overflow-wrap:anywhere">'+esc(value)+' <span style="color:#A9B6BA!important;font-size:13px!important">· '+esc(origin)+'</span></span></div>'
        }).join("")
        const capabilities=knowledge.capabilities
        const capabilityList=capabilities?.declared?.map(capability =>
            '<li style="color:#D6DFE1!important;font-size:13px!important">'+esc(capability.kind)+': '+esc(capability.name ?? capability.state ?? "")+'</li>').join("") ?? ""
        const provenance=knowledge.provenance
        const edges=d.edges??payload?.edges??[]
        const relations=edges.map(e=>'<button data-semantic-neighbor="'+esc(e.from===d.id?e.to:e.from)+'" style="display:block;width:100%;text-align:left;background:transparent;border:0;padding:10px 0;border-bottom:1px solid #394245;cursor:pointer"><div style="font-size:13px;font-weight:600;color:#E7F0F8">'+esc(label(e.from===d.id?e.to:e.from))+'</div><small style="color:#A9B6BA!important;font-size:13px!important">'+esc(e.kind??e.type)+' · '+(e.from===d.id?"Outgoing":"Incoming")+' ↗</small></button>').join("")
        const body=this.#tab==="ai"&&payload?'<button data-semantic-copy style="border:0;background:#C7F000;border-radius:5px;padding:7px;margin-top:10px;font-size:13px;color:#172020">Copy JSON</button><pre style="background:#151719;color:#C7F000;padding:12px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px">'+esc(JSON.stringify(payload,null,2))+'</pre>':this.#tab==="relations"?'<p style="font-size:13px!important;color:#D6DFE1!important;font-weight:600">Direct relationships · '+edges.length+'</p>'+(relations||'<p style="color:#D6DFE1!important;font-size:13px!important">No authorized relationships exposed.</p>'):fields+(properties?'<section style="background:#30383B;padding:12px;border-radius:8px;margin:10px 0"><div style="font-size:13px;font-weight:700;color:#A9B6BA;margin-bottom:6px">Properties</div>'+properties+'</section>':'')+(capabilityList?'<section style="background:#30383B;padding:12px;border-radius:8px;margin:10px 0"><div style="font-size:13px;font-weight:700;color:#A9B6BA;margin-bottom:6px">Declared capabilities</div><ul>'+capabilityList+'</ul></section>':'')+(provenance?'<section style="background:#30383B;padding:12px;border-radius:8px;margin:10px 0"><div style="font-size:13px;font-weight:700;color:#A9B6BA;margin-bottom:6px">Provenance</div><div style="color:#D6DFE1!important;font-size:13px!important">'+esc(provenance.origin)+' · revision '+esc(provenance.revision ?? "none")+'</div></section>':'')||'<p style="font-size:13px!important;color:#A9B6BA!important;line-height:1.5">No descriptive knowledge declared or exposed for this entity. Explore its relationships.</p>'
        return header+'<div style="display:flex;gap:10px;align-items:center;margin-bottom:16px"><div style="background:#394245;border-radius:9px;width:38px;height:38px;flex-shrink:0;display:grid;place-items:center">'+icon+'</div><div style="min-width:0"><div style="font-size:17px;font-weight:700;color:#E7F0F8;overflow-wrap:anywhere">'+esc(name)+'</div><small style="color:#A9B6BA!important;font-size:13px!important">'+esc(d.kind)+'</small></div></div><div style="display:flex;gap:3px">'+tabs+'</div>'+body+'<details style="margin-top:14px;color:#A9B6BA;font-size:13px"><summary style="color:#A9B6BA!important;font-size:13px!important">Technical identity</summary>'+esc(d.id)+'</details><details style="margin-top:8px;color:#A9B6BA;font-size:13px"><summary style="color:#A9B6BA!important;font-size:13px!important">Known limitations</summary><ul>'+this.#limitations.map(n=>'<li style="color:#D6DFE1!important;font-size:13px!important">'+esc(n)+'</li>').join("")+'</ul></details><div style="border-top:1px solid #394245;margin-top:16px;padding-top:10px;font-size:13px;color:#A9B6BA">✓ Authorized semantic knowledge</div>'
    }
}
