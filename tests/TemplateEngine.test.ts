import { TemplateEngine } from "../src/engine/TemplateEngine";

describe("TemplateEngine", () => {

    const engine = new TemplateEngine();

    describe("Variables", () => {

        test("should replace one variable", () => {

            expect(
                engine.render(
                    "Hello {{name}}",
                    {
                        name: "John"
                    }
                )
            ).toBe("Hello John");

        });

        test("should replace multiple variables", () => {

            expect(
                engine.render(
                    "{{first}} {{last}}",
                    {
                        first: "John",
                        last: "Doe"
                    }
                )
            ).toBe("John Doe");

        });

        test("should return an empty string for a missing variable", () => {

            expect(
                engine.render(
                    "Hello {{name}}",
                    {}
                )
            ).toBe("Hello ");

        });

        test("should render plain text", () => {

            expect(
                engine.render(
                    "Hello World",
                    {}
                )
            ).toBe("Hello World");

        });

        test("should render an empty template", () => {

            expect(
                engine.render(
                    "",
                    {}
                )
            ).toBe("");

        });

        test("should render adjacent variables", () => {

            expect(
                engine.render(
                    "{{first}}{{last}}",
                    {
                        first: "John",
                        last: "Doe"
                    }
                )
            ).toBe("JohnDoe");

        });

    });

});