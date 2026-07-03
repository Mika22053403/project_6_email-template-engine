import { TemplateEngine } from "../src/engine/TemplateEngine";

describe("TemplateEngine", () => {

    let engine: TemplateEngine;

    beforeEach(() => {
        engine = new TemplateEngine();
    });

    it("renders simple variables end to end", () => {
        const output = engine.render(
            "Hello {{name}}, welcome to {{company}}",
            { name: "John", company: "OpenAI" }
        );

        expect(output).toBe("Hello John, welcome to OpenAI");
    });

    it("renders the sample brief: variable + if block", () => {
        const template =
            "Hello {{name}}\n{{#if premium}}\nWelcome Premium User\n{{/if}}";

        const output = engine.render(template, {
            name: "John",
            premium: true
        });

        expect(output).toBe("Hello John\n\nWelcome Premium User\n");
    });

    it("skips the if block when the condition is false", () => {
        const template = "Hello {{name}}{{#if premium}} (Premium){{/if}}";

        const output = engine.render(template, {
            name: "John",
            premium: false
        });

        expect(output).toBe("Hello John");
    });

    it("renders a loop over a collection", () => {
        const template = "{{#each skills}}{{this}}, {{/each}}";

        const output = engine.render(template, {
            skills: ["TypeScript", "Node.js"]
        });

        expect(output).toBe("TypeScript, Node.js, ");
    });

    it("renders nested loops and conditions together", () => {
        const template =
            "{{#each orders}}{{#if paid}}#{{id}} paid; {{/if}}{{/each}}";

        const output = engine.render(template, {
            orders: [
                { id: 1, paid: true },
                { id: 2, paid: false },
                { id: 3, paid: true }
            ]
        });

        expect(output).toBe("#1 paid; #3 paid; ");
    });

    it("supports partial templates by composing render calls", () => {
        const header = engine.render("Hi {{name}},", { name: "John" });
        const body = engine.render("Order #{{id}} shipped.", { id: 42 });

        const output = `${header}\n${body}`;

        expect(output).toBe("Hi John,\nOrder #42 shipped.");
    });

});
