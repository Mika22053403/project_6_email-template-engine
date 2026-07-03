import { Parser } from "./Parser";
import { Renderer } from "./Renderer";

export class TemplateEngine {

    private readonly parser: Parser;
    private readonly renderer: Renderer;

    /**
     * Creates a new TemplateEngine instance.
     */
    constructor() {
        this.parser = new Parser();
        this.renderer = new Renderer();
    }

    /**
     * Renders a template using the provided context.
     *
     * @param template Template string
     * @param context Data used for rendering
     * @returns Rendered output
     */
    public render(
        template: string,
        context: Record<string, unknown>
    ): string {

        const ast = this.parser.parse(template);

        return this.renderer.render(ast, context);

    }

}