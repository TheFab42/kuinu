// Collection is an InteractionComponent composition mechanism. It reconciles
// item identities but does not become an owner of the menu data.
export const pizzaMenuCollectionFulfillment = {
    value: {
        className: "PizzaToppingWidget",
        idField: "id"
    },
    binding: {
        // The Collection resolves its item list from this owner-supplied binding.
        items: async () => [
            {id: "margherita", label: "Margherita"},
            {id: "diavola", label: "Diavola"}
        ],
        // Per-item fulfillment receives the raw item identifier.
        contractFulfillment: async id => ({
            value: {label: ({margherita: "Margherita", diavola: "Diavola"})[id]},
            binding: {},
            callback: {}
        })
    },
    callback: {}
}

// A parent IC can use this fulfillment when it declares a child of class
// "Collection"; removal requests destruction of obsolete item instances.
