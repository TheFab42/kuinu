import { InteractionComponent } from "kuinu/InteractionComponent.js"

/** Metadata-only inspector; it never receives raw instances or registry objects. */
export class NodeInspectorIC extends InteractionComponent {
    static declaration = {
        layer: "NodeInspectorIC",
        semantics: {purpose: "Show authorized selected-node metadata with evidence provenance", userGoal: "Explore authorized runtime semantics", guidance: "Use only authorized read-only semantic evidence."},
        intentContract: {inbound: {showDetails: {}}, outbound: {}}
    }
    #details = {status: "Select an authorized node"}
    #limitations = []
    #aiFormat = false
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
                    if(event.target.closest("[data-semantic-format]")) {
                        this.#aiFormat=!this.#aiFormat
                        await this.#interactionComponent.refreshInteractionComponent("panel")
                    } else if(event.target.closest("[data-semantic-copy]") && this.#details.semanticPayload) {
                        try {await navigator.clipboard.writeText(JSON.stringify(this.#details.semanticPayload,null,2))}
                        catch {event.target.textContent="Copy unavailable"}
                    }
                }}],
                style: [{when: {}, style: {display: "block", padding: "15px", backgroundColor: "#FFFFFF", color: "#172020",
                    borderRadius: "12px", minWidth: "0", overflowWrap: "anywhere", fontSize: "13px"}}]}
        }})
    })
    #escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    }
    #markup() {
        const d=this.#details, payload=d.semanticPayload
        const esc=v=>this.#escape(v)
        const name=d.name??d.classId?.split(".").at(-1)??(()=>{try{return JSON.parse(d.id).at(-1)}catch{return d.kind??"Select a node"}})()
        const header='<strong>Semantic Inspector</strong>'
        if(d.status)return header+'<p>'+esc(d.status)+'</p>'
        const controls=payload?'<p><button data-semantic-format>'+ (this.#aiFormat?"Human readable":"{ } AI Format")+'</button> '+(this.#aiFormat?'<button data-semantic-copy>Copy JSON</button>':"")+'</p>':""
        if(this.#aiFormat&&payload)return header+controls+'<pre style="background:#151719;color:#C7F000;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(JSON.stringify(payload,null,2))+'</pre>'
        const fields=["purpose","description","userGoal","guidance"].filter(k=>typeof d[k]==="string").map(k=>'<p><strong>'+esc(k)+'</strong><br>'+esc(d[k])+'</p>').join("")
        const relationships=(d.edges??[]).map(e=>'<li>'+esc(e.type)+' · '+esc(e.from===d.id?e.to:e.from)+'</li>').join("")
        return header+controls+'<h2 style="margin-bottom:4px">'+esc(name)+'</h2><small>'+esc(d.kind)+' · '+esc(d.provenance)+'</small>'+ (fields||'<p>No descriptive fields exposed for this node.</p>')+'<h4>Relationships</h4><ul>'+relationships+'</ul><details><summary>Technical identity</summary>'+esc(d.id)+'</details><details><summary>Known limitations</summary><ul>'+this.#limitations.map(n=>'<li>'+esc(n)+'</li>').join("")+'</ul></details>'
    }
}
