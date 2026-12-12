import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Metadata-only inspector; it never receives raw instances or registry objects. */
export class NodeInspectorIC extends InteractionComponent {
    static declaration = {
        layer: "NodeInspectorIC",
        semantics: {purpose: "Show authorized selected-node metadata with evidence provenance", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {inbound: {showDetails: {}}, outbound: {inspectNeighbor: {}}}
    }
    #details = {status: "Select an authorized node"}
    #limitations = []
    #tab = "knowledge"
    #interactionComponent = this.defineInteractionComponent({
        layer: NodeInspectorIC.declaration.layer,
        dataModel: () => ({}),
        intentMapping: () => ({inbound: {showDetails: [{action: "showDetails"}]}}),
        stateMachine: () => ({defaultState: "Available", rules: {Available: {
            definition: {id: 0, priority: -1},
            actions: {showDetails: {action: async ({details, limitations}) => {
                this.#details = details ?? {status: "unavailable"}
                this.#limitations = Array.isArray(limitations) ? limitations : []
                await this.#interactionComponent.refreshInteractionComponent("panel")
            }}}
        }}}),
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
        }})
    })
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const d=this.#details,payload=d.semanticPayload,esc=v=>this.#escape(v)
        const label=id=>{try{return JSON.parse(id).at(-1).split(".").at(-1)}catch{return String(id??"Unknown")}}
        const name=d.name??d.classId?.split(".").at(-1)??label(d.id)
        const appearance={domain:["#B9DDBB","▣"],concept:["#D9C9ED","◇"],domainCapability:["#F2D5A0","⚡"],layerCapability:["#F2D5A0","⚡"],orchestrator:["#F2D5A0","▷"],interactionComponent:["#BBDDF5","▦"],workspace:["#B9DDBB","▤"]}[d.componentType??d.kind]??["#E7F0F8","◎"]
        const header='<div style="font-size:10px;letter-spacing:1.5px;color:#A9B6BA;font-weight:700;margin-bottom:16px">KNOWLEDGE INSPECTOR</div>'
        if(d.status)return header+'<div style="padding:24px 12px;background:#30383B;border-radius:8px;text-align:center;color:#A9B6BA">◎<p>'+esc(d.status)+'</p></div>'
        const tabs=[["knowledge","Knowledge"],["relations","Relations"],...(payload?[["ai","{ } AI"]]:[])].map(([id,title])=>'<button data-semantic-tab="'+id+'" style="flex:1;border:0;border-radius:5px;padding:8px 4px;font-size:11px;font-weight:600;cursor:pointer;background:'+(this.#tab===id?"#C7F000":"#394245")+';color:'+(this.#tab===id?"#172020":"#E7F0F8")+'">'+title+'</button>').join("")
        const fields=[["purpose","Purpose"],["description","Description"],["userGoal","User goal"],["guidance","Guidance"]].filter(([k])=>typeof d[k]==="string"&&d[k].trim()).map(([k,title])=>'<section style="background:#30383B;padding:12px;border-radius:8px;margin:10px 0"><div style="font-size:11px;font-weight:700;color:#A9B6BA;margin-bottom:6px">'+title+'</div><div style="line-height:1.55">'+esc(d[k])+'</div></section>').join("")
        const edges=d.edges??payload?.edges??[]
        const relations=edges.map(e=>'<button data-semantic-neighbor="'+esc(e.from===d.id?e.to:e.from)+'" style="display:block;width:100%;text-align:left;background:transparent;border:0;padding:10px 0;border-bottom:1px solid #394245;cursor:pointer"><div style="font-size:13px;font-weight:600;color:#E7F0F8">'+esc(label(e.from===d.id?e.to:e.from))+'</div><small style="color:#A9B6BA">'+esc(e.kind??e.type)+' · '+(e.from===d.id?"Outgoing":"Incoming")+' ↗</small></button>').join("")
        const body=this.#tab==="ai"&&payload?'<button data-semantic-copy style="border:0;background:#C7F000;border-radius:5px;padding:7px;margin-top:10px">Copy JSON</button><pre style="background:#151719;color:#C7F000;padding:12px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px">'+esc(JSON.stringify(payload,null,2))+'</pre>':this.#tab==="relations"?'<p style="font-size:13px;font-weight:600">Direct relationships · '+edges.length+'</p>'+(relations||'<p>No authorized relationships exposed.</p>'):fields||'<p style="font-size:13px;color:#A9B6BA;line-height:1.5">No descriptive knowledge declared or exposed for this entity. Explore its relationships.</p>'
        return header+'<div style="display:flex;gap:10px;align-items:center;margin-bottom:16px"><div style="color:#172020;background:'+appearance[0]+';border-radius:9px;padding:12px;font-size:22px">'+appearance[1]+'</div><div style="min-width:0"><div style="font-size:17px;font-weight:700;color:#E7F0F8;overflow-wrap:anywhere">'+esc(name)+'</div><small style="color:#A9B6BA">'+esc(d.kind)+'</small></div></div><div style="display:flex;gap:3px">'+tabs+'</div>'+body+'<details style="margin-top:14px;color:#A9B6BA;font-size:11px"><summary>Technical identity</summary>'+esc(d.id)+'</details><details style="margin-top:8px;color:#A9B6BA;font-size:11px"><summary>Known limitations</summary><ul>'+this.#limitations.map(n=>'<li>'+esc(n)+'</li>').join("")+'</ul></details><div style="border-top:1px solid #394245;margin-top:16px;padding-top:10px;font-size:10px;color:#A9B6BA">✓ Authorized semantic knowledge</div>'
    }
}
