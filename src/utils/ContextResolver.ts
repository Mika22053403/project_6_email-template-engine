/**
 * Utility class for resolving values from a context object.
 */
export class ContextResolver {

    /**
     * Resolves a value from the context.
     *
     * Supports:
     * - Simple keys:
     *   {{name}}
     *
     * - Nested keys:
     *   {{user.name}}
     *   {{user.address.city}}
     *
     * Returns undefined if the key does not exist.
     */
    public static resolve(
        context: Record<string, unknown>,
        key: string
    ): unknown {

        const parts = key.split(".");

        let current: unknown = context;

        for (const part of parts) {

            if (
                current !== null &&
                typeof current === "object" &&
                part in (current as Record<string, unknown>)
            ) {
                current = (current as Record<string, unknown>)[part];
            } else {
                return undefined;
            }

        }

        return current;

    }

}