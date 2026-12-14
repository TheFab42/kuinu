const knowledgeOnlyTopics = new Set(["Workspace", "FabElement", "DomainModel", "Concept"])

export function protocolSourceSections(topic, source) {
    const declarationStart = source.indexOf("    static declaration = {")
    const fulfillmentOffset = declarationStart === -1
        ? -1
        : source.slice(declarationStart).search(/\n    #[\w$]+/)
    const fulfillmentStart = fulfillmentOffset === -1 ? -1 : declarationStart + fulfillmentOffset

    if (declarationStart !== -1 && fulfillmentStart !== -1) {
        return [
            {title: "Declarative Knowledge", source: source.slice(0, fulfillmentStart).trimEnd()},
            {title: "Executable Fulfillment", source: source.slice(fulfillmentStart).trim()}
        ]
    }

    const isKnowledge = knowledgeOnlyTopics.has(topic)
    return [
        {title: "Declarative Knowledge", source: isKnowledge ? source : ""},
        {title: "Executable Fulfillment", source: isKnowledge ? "" : source}
    ]
}
