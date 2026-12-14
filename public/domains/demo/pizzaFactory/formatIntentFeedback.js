// Render protocol failures without replacing successful business feedback.
export function formatIntentFeedback(action, response) {
    if (!response || response.outcome === "executed") return ""
    const reason = response.context?.reason ?? response.outcome
    if (reason === "guardRejected") return ""
    const state = response.context?.currentState
    const descriptions = {
        actionNotAvailable: "Action not available",
        actionAlreadyRunning: "Action already running",
        executionFailed: "Action execution failed",
        intentNotMapped: "Intent not mapped"
    }
    return action + ": " + (descriptions[reason] ?? reason) + (state ? " (state: " + state + ")" : "")
}
