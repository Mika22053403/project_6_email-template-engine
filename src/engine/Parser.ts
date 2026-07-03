import {
    TemplateNode,
    TextNode,
    VariableNode,
    IfNode,
    EachNode
} from "../ast/nodes";

/**
 * Internal token representation used before the AST is built.
 * Tokenizing first (instead of parsing directly into a tree) keeps
 * the "find the tags" logic separate from the "build the tree" logic.
 */
type Token =
    | { kind: "text"; value: string }
    | { kind: "variable"; name: string }
    | { kind: "if-open"; condition: string }
    | { kind: "if-close" }
    | { kind: "each-open"; collection: string }
    | { kind: "each-close" };

export class Parser {

    /**
     * Matches, in order of priority:
     * 1. {{#if condition}}
     * 2. {{/if}}
     * 3. {{#each collection}}
     * 4. {{/each}}
     * 5. {{variable}} (supports dot notation, e.g. {{user.name}})
     */
    private static readonly TOKEN_REGEX =
        /{{\s*#if\s+([\w.]+)\s*}}|{{\s*\/if\s*}}|{{\s*#each\s+([\w.]+)\s*}}|{{\s*\/each\s*}}|{{\s*([\w.]+)\s*}}/g;

    /**
     * Parses a template string into a nested AST.
     * Throws if a block tag is opened but never closed (or vice versa).
     */
    public parse(template: string): TemplateNode[] {

        const tokens = this.tokenize(template);

        const { nodes, index } = this.parseNodes(tokens, 0);

        if (index !== tokens.length) {
            const dangling = tokens[index];
            throw new Error(
                `Unexpected closing tag "${dangling.kind}" with no matching opening tag.`
            );
        }

        return nodes;

    }

    /**
     * Splits the raw template into a flat list of tokens.
     * Nesting is not resolved here, only tag recognition.
     */
    private tokenize(template: string): Token[] {

        const tokens: Token[] = [];
        const regex = new RegExp(Parser.TOKEN_REGEX);

        let lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = regex.exec(template)) !== null) {

            // Preserve any plain text before this tag
            if (match.index > lastIndex) {
                tokens.push({
                    kind: "text",
                    value: template.slice(lastIndex, match.index)
                });
            }

            const [fullMatch, ifCondition, eachCollection, variableName] = match;

            if (ifCondition !== undefined) {
                tokens.push({ kind: "if-open", condition: ifCondition });
            } else if (eachCollection !== undefined) {
                tokens.push({ kind: "each-open", collection: eachCollection });
            } else if (variableName !== undefined) {
                tokens.push({ kind: "variable", name: variableName });
            } else if (/^\{\{\s*\/if\s*\}\}$/.test(fullMatch)) {
                tokens.push({ kind: "if-close" });
            } else if (/^\{\{\s*\/each\s*\}\}$/.test(fullMatch)) {
                tokens.push({ kind: "each-close" });
            }

            lastIndex = regex.lastIndex;

        }

        // Preserve trailing text after the last tag
        if (lastIndex < template.length) {
            tokens.push({
                kind: "text",
                value: template.slice(lastIndex)
            });
        }

        return tokens;

    }

    /**
     * Recursively converts a flat token list into a nested AST.
     * Stops (without consuming) when it hits a closing tag that
     * belongs to a parent call, so the caller can validate it.
     *
     * @returns the parsed nodes plus the index of the first
     * unconsumed token (either a matching close tag or end of input).
     */
    private parseNodes(
        tokens: Token[],
        start: number
    ): { nodes: TemplateNode[]; index: number } {

        const nodes: TemplateNode[] = [];
        let i = start;

        while (i < tokens.length) {

            const token = tokens[i];

            // A close tag belongs to whichever open tag called us; stop here.
            if (token.kind === "if-close" || token.kind === "each-close") {
                break;
            }

            if (token.kind === "text") {
                const textNode: TextNode = {
                    type: "text",
                    value: token.value
                };
                nodes.push(textNode);
                i++;
                continue;
            }

            if (token.kind === "variable") {
                const variableNode: VariableNode = {
                    type: "variable",
                    name: token.name
                };
                nodes.push(variableNode);
                i++;
                continue;
            }

            if (token.kind === "if-open") {
                const { nodes: children, index: nextIndex } =
                    this.parseNodes(tokens, i + 1);

                if (tokens[nextIndex]?.kind !== "if-close") {
                    throw new Error(
                        `Missing closing {{/if}} for condition "${token.condition}".`
                    );
                }

                const ifNode: IfNode = {
                    type: "if",
                    condition: token.condition,
                    children
                };
                nodes.push(ifNode);

                i = nextIndex + 1; // skip past the close tag
                continue;
            }

            if (token.kind === "each-open") {
                const { nodes: children, index: nextIndex } =
                    this.parseNodes(tokens, i + 1);

                if (tokens[nextIndex]?.kind !== "each-close") {
                    throw new Error(
                        `Missing closing {{/each}} for collection "${token.collection}".`
                    );
                }

                const eachNode: EachNode = {
                    type: "each",
                    collection: token.collection,
                    children
                };
                nodes.push(eachNode);

                i = nextIndex + 1; // skip past the close tag
                continue;
            }

            i++;

        }

        return { nodes, index: i };

    }

}
