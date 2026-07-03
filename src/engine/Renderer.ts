import {
    TemplateNode,
    TextNode,
    VariableNode,
    IfNode,
    EachNode
} from "../ast/nodes";
import { ContextResolver } from "../utils/ContextResolver";

export class Renderer {

    /**
     * Render all AST nodes.
     */
    public render(
        nodes: TemplateNode[],
        context: Record<string, unknown>
    ): string {

        let output = "";

        for (const node of nodes) {

            switch (node.type) {

                case "text":
                    output += this.renderText(node);
                    break;

                case "variable":
                    output += this.renderVariable(node, context);
                    break;

                case "if":
                    output += this.renderIf(node, context);
                    break;

                case "each":
                    output += this.renderEach(node, context);
                    break;

                default:
                    // Exhaustiveness check: if a new node type is added to
                    // the AST without a case here, this line fails to compile.
                    throw new Error(
                        `Unsupported node type: ${(node as TemplateNode).type}`
                    );

            }

        }

        return output;

    }

    /**
     * Render plain text.
     */
    private renderText(node: TextNode): string {

        return node.value;

    }

    /**
     * Render a variable. Missing values render as an empty string.
     */
    private renderVariable(
        node: VariableNode,
        context: Record<string, unknown>
    ): string {

        const value = ContextResolver.resolve(
            context,
            node.name
        );

        return value !== undefined
            ? String(value)
            : "";

    }

    /**
     * Render an {{#if}} block. Children are only rendered when the
     * resolved condition is truthy. Supports simple truthiness only
     * (no comparison operators or negation).
     */
    private renderIf(
        node: IfNode,
        context: Record<string, unknown>
    ): string {

        const value = ContextResolver.resolve(context, node.condition);

        return this.isTruthy(value)
            ? this.render(node.children, context)
            : "";

    }

    /**
     * Render an {{#each}} block once per item in the resolved collection.
     * Non-array values render as an empty string rather than throwing,
     * so a missing or malformed collection degrades gracefully.
     */
    private renderEach(
        node: EachNode,
        context: Record<string, unknown>
    ): string {

        const collection = ContextResolver.resolve(context, node.collection);

        if (!Array.isArray(collection)) {
            return "";
        }

        let output = "";

        for (const item of collection) {
            const itemContext = this.createLoopContext(context, item);
            output += this.render(node.children, itemContext);
        }

        return output;

    }

    /**
     * Builds the context available inside a loop iteration.
     *
     * - Object items have their own properties merged over the parent
     *   context, so {{skill}} works when iterating over [{skill: "TS"}].
     * - Primitive items (strings, numbers) are exposed via {{this}}.
     * - The parent context remains accessible for keys not shadowed by
     *   the current item, so nested/each blocks can still reach outer data.
     */
    private createLoopContext(
        parentContext: Record<string, unknown>,
        item: unknown
    ): Record<string, unknown> {

        if (item !== null && typeof item === "object" && !Array.isArray(item)) {
            return {
                ...parentContext,
                ...(item as Record<string, unknown>),
                this: item
            };
        }

        return {
            ...parentContext,
            this: item
        };

    }

    /**
     * Determines truthiness for {{#if}} conditions.
     * Empty arrays are treated as falsy, matching common template engines.
     */
    private isTruthy(value: unknown): boolean {

        if (Array.isArray(value)) {
            return value.length > 0;
        }

        return Boolean(value);

    }

}
