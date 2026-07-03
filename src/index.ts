import { TemplateEngine } from "./engine/TemplateEngine";

/**
 * Create a new template engine.
 */
const engine = new TemplateEngine();

/**
 * Example template demonstrating variables, conditions, and loops.
 */
const template = `
Hello {{name}}

{{#if premium}}
Welcome back, valued Premium member!
{{/if}}

Your skills:
{{#each skills}}
- {{this}}
{{/each}}

Your orders:
{{#each orders}}
Order #{{id}}: {{item}} x{{quantity}}
{{/each}}

Welcome to {{company}}

Have a great day!
`;

/**
 * Example data.
 */
const context = {
    name: "John",
    company: "OpenAI",
    premium: true,
    skills: ["TypeScript", "Node.js", "Testing"],
    orders: [
        { id: 101, item: "Keyboard", quantity: 1 },
        { id: 102, item: "Monitor", quantity: 2 }
    ]
};

/**
 * Render the template.
 */
const output = engine.render(template, context);

/**
 * Print the result.
 */
console.log(output);
