// Preserve only properties whose definitions cannot be overwritten by a later unknown key.
export class PartialObjectResolver {
    resolve(expression) {
        if (expression?.kind !== "object") return {entries:[],complete:false}
        const entries = []
        const seen = new Set()
        let unknownLater = false
        let complete = true
        for (const entry of [...expression.entries].reverse()) {
            if (entry.kind !== "property" || entry.name === "__proto__") {
                complete = false
                // A sole computed key has a known value but an unknown runtime identity.
                if (expression.entries.length === 1 && entry.computedValue) entries.push({name:"<computed@"+entry.location.line+":"+entry.location.column+">",value:entry.computedValue,location:entry.location,dynamicName:true})
                unknownLater = true
                continue
            }
            if (seen.has(entry.name)) {complete=false;continue}
            seen.add(entry.name)
            if (!unknownLater) entries.push(entry)
        }
        return {entries:entries.reverse(),complete}
    }
}
