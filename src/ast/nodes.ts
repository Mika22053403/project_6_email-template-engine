/* Represents the base interface for every node in the template AST.*/
export interface BaseNode {
    type: string;
}

/*Represents plain text.
 *
 * Example:
 * Hello World
 */
export interface TextNode extends BaseNode {
    type: "text";
    value: string;
}

/**
 * Represents a variable.
 *
 * Example:
 * {{name}}
 */
export interface VariableNode extends BaseNode {
    type: "variable";
    name: string;
}

/**
 * Represents an if block.
 *
 * Example:
 * {{#if premium}}
 * ...
 * {{/if}}
 */
export interface IfNode extends BaseNode {
    type: "if";
    condition: string;
    children: TemplateNode[];
}

/**
 * Represents an each loop.
 *
 * Example:
 * {{#each skills}}
 * ...
 * {{/each}}
 */
export interface EachNode extends BaseNode {
    type: "each";
    collection: string;
    children: TemplateNode[];
}

/**
 * Represents any valid node in the template AST.
 */
export type TemplateNode =
    | TextNode
    | VariableNode
    | IfNode
    | EachNode;