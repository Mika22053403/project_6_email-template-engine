import { Parser } from "../src/engine/Parser";

describe("Parser", () => {

    let parser: Parser;

    beforeEach(() => {
        parser = new Parser();
    });

    it("parses plain text with no tags", () => {
        const nodes = parser.parse("Hello World");

        expect(nodes).toEqual([
            { type: "text", value: "Hello World" }
        ]);
    });

    it("parses a single variable", () => {
        const nodes = parser.parse("Hello {{name}}");

        expect(nodes).toEqual([
            { type: "text", value: "Hello " },
            { type: "variable", name: "name" }
        ]);
    });

    it("parses a dotted (nested key) variable", () => {
        const nodes = parser.parse("{{user.address.city}}");

        expect(nodes).toEqual([
            { type: "variable", name: "user.address.city" }
        ]);
    });

    it("parses an if block", () => {
        const nodes = parser.parse("{{#if premium}}Welcome{{/if}}");

        expect(nodes).toEqual([
            {
                type: "if",
                condition: "premium",
                children: [{ type: "text", value: "Welcome" }]
            }
        ]);
    });

    it("parses an each block", () => {
        const nodes = parser.parse("{{#each skills}}{{this}}{{/each}}");

        expect(nodes).toEqual([
            {
                type: "each",
                collection: "skills",
                children: [{ type: "variable", name: "this" }]
            }
        ]);
    });

    it("parses nested each blocks", () => {
        const nodes = parser.parse(
            "{{#each teams}}{{#each members}}{{name}}{{/each}}{{/each}}"
        );

        expect(nodes).toEqual([
            {
                type: "each",
                collection: "teams",
                children: [
                    {
                        type: "each",
                        collection: "members",
                        children: [{ type: "variable", name: "name" }]
                    }
                ]
            }
        ]);
    });

    it("parses if nested inside each", () => {
        const nodes = parser.parse(
            "{{#each users}}{{#if active}}{{name}}{{/if}}{{/each}}"
        );

        expect(nodes).toEqual([
            {
                type: "each",
                collection: "users",
                children: [
                    {
                        type: "if",
                        condition: "active",
                        children: [{ type: "variable", name: "name" }]
                    }
                ]
            }
        ]);
    });

    it("throws when an if block is not closed", () => {
        expect(() => parser.parse("{{#if premium}}Welcome")).toThrow(
            /Missing closing \{\{\/if\}\}/
        );
    });

    it("throws when an each block is not closed", () => {
        expect(() => parser.parse("{{#each skills}}{{this}}")).toThrow(
            /Missing closing \{\{\/each\}\}/
        );
    });

    it("throws on a closing tag with no matching opening tag", () => {
        expect(() => parser.parse("Hello{{/if}}")).toThrow(
            /Unexpected closing tag/
        );
    });

});
