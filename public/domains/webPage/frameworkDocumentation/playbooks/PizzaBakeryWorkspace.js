// Workspace is a runtime presentation context, not a workflow owner or an
// application component class that this playbook invents.
// The Orchestrator passes slots and shell styling to the runtime capability;
// neither is inferred from ownership or from presentation claims.
export const pizzaBakeryWorkspaceSetup = {
    id: "PizzaBakeryWorkspace",
    slots: {
        main: {gridArea: "main", capacity: 1},
        receipt: {gridArea: "receipt", capacity: 1}
    },
    style: [
        {when: {breakpoint: "screen"}, style: {
            display: "grid",
            gridTemplateColumns: "minmax(0, 3fr) minmax(240px, 1fr)",
            gridTemplateAreas: '"main receipt"'
        }},
        {when: {breakpoint: "mobile"}, style: {
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gridTemplateAreas: '"main" "receipt"'
        }}
    ]
}

// Call this from an Orchestrator action through its layer capability; the
// returned Workspace remains responsible for presentation admission.
export async function createPizzaBakeryWorkspace(orchestratorLayer) {
    return await orchestratorLayer.instantiateWorkspace(pizzaBakeryWorkspaceSetup)
}
