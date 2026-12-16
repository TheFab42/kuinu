/**
 * @kuinuComponent
 * @name ValueDeclaration
 * @file public/kuinuCore/ValueDeclaration.js
 * @purpose
 * Validate declared values and input omission.
 * @responsibilities
 * - Check value types, formats and enumerations
 * - Resolve optional values and validated defaults
 * @interfaces
 * - ContractHandler and LayerDeclaration: value validation
 * @architecturalContext
 * Validation preserves declared contracts and legacy null-default semantics.
 * @internalStructure
 * - Value and structured format validation
 * - Input omission and default resolution
 */
// Shared value validation. Legacy null-default behavior is retained unless nullable is explicit.
export class ValueDeclaration {
    static declaration = {
        "identity": {
            "id": "ValueDeclaration",
            "name": "ValueDeclaration",
            "type": "Infrastructure"
        },
        "semantics": {
            "purpose": "Validate declared values",
            "description": "Checks types, formats, enums and input omission; retains legacy null-default compatibility when nullable is unspecified."
        },
        "properties": {},
        "relations": {
            "validates": [
                "property",
                "fulfillment"
            ]
        }
    }

    static validateValue(value, definition) {

        const {
            dataType,
            format,
            defaultValue
        } = definition


        if (definition.enum !== undefined && (!Array.isArray(definition.enum) || !definition.enum.includes(value))) return false

        // null is explicitly permitted when null is the declared default
        if (value === null) {
            return definition.nullable === true || (definition.nullable === undefined && defaultValue === null)
        }


        switch (dataType) {

            case 'array':

                if (!Array.isArray(value)) {
                    return false
                }

                if (!format) {
                    return true
                }

                return value.every(
                    entry => ValueDeclaration.#validateFormat(entry, format)
                )


            case 'object':

                if (
                    !value ||
                    typeof value !== 'object' ||
                    Array.isArray(value)
                ) {
                    return false
                }

                if (!format) {
                    return true
                }

                return ValueDeclaration.#validateFormat(value, format)


            case 'function':

                return typeof value === 'function'


            default:

                return typeof value === dataType
        }
    }


    static #validateFormat(value, format) {

        /*
         * Array of primitives:
         *
         * format: 'string'
         */

        if (typeof format === 'string') {
            return typeof value === format
        }


        /*
         * Structured object:
         *
         * format: {
         *     breakpoint: 'string',
         *     color: 'string'
         * }
         */

        if (
            !value ||
            typeof value !== 'object' ||
            Array.isArray(value)
        ) {
            return false
        }


        return Object.entries(format).every(
            ([key, dataType]) =>
                Object.hasOwn(value, key) &&
                typeof value[key] === dataType
        )
    }



    // Resolve omission independently of explicit undefined or null.
    static resolveInput({provided, name, definition}) {
        if (Object.hasOwn(provided, name)) {
            const value = provided[name]
            if (value === undefined || !this.validateValue(value, definition)) throw new Error("ValueDeclaration | invalid value: " + name)
            return {present: true, value}
        }
        if (definition.optional !== true) throw new Error("ValueDeclaration | missing value: " + name)
        if (!Object.hasOwn(definition, "defaultValue")) return {present: false}
        const value = definition.defaultValue
        if (value === undefined || !this.validateValue(value, definition)) throw new Error("ValueDeclaration | invalid default: " + name)
        return {present: true, value}
    }
}
