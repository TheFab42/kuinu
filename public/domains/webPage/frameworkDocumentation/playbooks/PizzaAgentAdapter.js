// An agent is an interaction modality, not a fifth Kuinu component role.
// Inject the model adapter so the application remains independent of a provider.
export async function proposePizzaOrder({model, request, menu}) {
    const proposal = await model.generateObject({
        instruction: "Suggest one menu item matching the customer's request.",
        input: {request, menu},
        schema: {
            type: "object",
            properties: {pizza: {type: "string"}},
            required: ["pizza"],
            additionalProperties: false
        }
    })

    // Model output is untrusted input. Return a proposal only; the owning
    // Orchestrator validates it and decides whether to send any Kuinu intent.
    return {type: "suggestPizza", intent: {pizza: proposal.pizza}}
}
