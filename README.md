# Project 6 - Email Template Engine

A simple and extensible email template engine built with **TypeScript**.

This project parses template strings and replaces placeholders with values from a provided context object. It demonstrates object-oriented programming, parser design, rendering logic, unit testing, and clean project architecture.

---

## Features

- Replace template variables (including nested keys, e.g. `{{user.name}}`)
- Conditional blocks: `{{#if condition}} ... {{/if}}`
- Loops: `{{#each collection}} ... {{/each}}`
- Nested loops and nested conditions (any depth)
- Parse templates into an Abstract Syntax Tree (AST)
- Render templates using a context object
- Context value resolution
- Clean modular architecture
- Written in TypeScript
- Unit tested with Jest

---

## Example

### Template

```text
Hello {{name}}

{{#if premium}}
Welcome Premium User
{{/if}}

Your skills:
{{#each skills}}
- {{this}}
{{/each}}

Welcome to {{company}}
```

### Context

```typescript
{
    name: "John",
    company: "OpenAI",
    premium: true,
    skills: ["TypeScript", "Node.js"]
}
```

### Output

```text
Hello John

Welcome Premium User

Your skills:
- TypeScript
- Node.js

Welcome to OpenAI
```

---

## Conditions (`{{#if}}`)

```text
{{#if premium}}
Welcome Premium User
{{/if}}
```

- The condition is a context key (supports dot notation, e.g. `{{#if user.isAdmin}}`).
- Truthiness follows normal JavaScript rules, except empty arrays are treated as falsy.
- Only simple truthy checks are supported — there is no `{{#if}} ... {{else}}`, no `!`, and no comparison operators (`==`, `>`, etc.) in this version.

## Loops (`{{#each}}`)

```text
{{#each skills}}
- {{this}}
{{/each}}
```

- `collection` must resolve to an array; anything else renders as an empty string.
- Inside the loop:
  - `{{this}}` refers to the current item (useful for arrays of primitives, e.g. `["TypeScript", "Node.js"]`).
  - If the item is an object, its properties are available directly, e.g. `{{#each orders}}{{id}}{{/each}}` for `orders: [{ id: 1 }]`.
  - Variables from the outer context are still accessible inside the loop (the item's own properties take priority if names collide).
- `{{#each}}` and `{{#if}}` can be nested inside each other to any depth.

## Partial Templates

There's no dedicated `{{> partial}}` syntax yet, but partials are straightforward to compose today by rendering pieces separately and combining the strings:

```typescript
const header = engine.render("Hi {{name}},", context);
const body = engine.render("Order #{{id}} shipped.", context);
const output = `${header}\n${body}`;
```

A first-class `{{> partialName}}` tag is listed under Future Improvements.

---

## Project Structure

```text
project_6_email-template-engine
│
├── src
│   ├── ast
│   │   └── nodes.ts
│   │
│   ├── engine
│   │   ├── Parser.ts
│   │   ├── Renderer.ts
│   │   └── TemplateEngine.ts
│   │
│   ├── utils
│   │   └── ContextResolver.ts
│   │
│   └── index.ts
│
├── tests
│   ├── Parser.test.ts
│   ├── Renderer.test.ts
│   └── TemplateEngine.test.ts
│
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

---

## Installation

Clone the repository.

```bash
git clone <repository-url>
```

Move into the project directory.

```bash
cd project_6_email-template-engine
```

Install dependencies.

```bash
npm install
```

---

## Build

```bash
npm run build
```

---

## Run

```bash
npx ts-node src/index.ts
```

---

## Run Tests

```bash
npm test
```

---

## Technologies Used

- TypeScript
- Node.js
- Jest
- ts-jest

---

## Design Decisions

The project follows a modular architecture.

### Parser

Responsible for converting the template into an Abstract Syntax Tree (AST).

### Renderer

Traverses the AST and produces the final rendered output.

### TemplateEngine

Coordinates parsing and rendering while providing a simple public API.

### ContextResolver

Retrieves values from the context object used during rendering.

---

## Assumptions

- Missing variables are rendered as empty strings.
- Variable names are case-sensitive.
- Templates are provided as strings.
- Context data is supplied as a JavaScript object.
- `{{#if}}` supports simple truthy checks only (no `else`, no operators, no negation).
- `{{#each}}` requires the resolved collection to be an array; anything else renders as an empty string rather than throwing, so a template with optional/missing list data doesn't crash.
- Inside `{{#each}}`, object items expose their own properties directly, and `{{this}}` always refers to the raw current item — this mirrors the convention used by most mainstream template engines (e.g. Handlebars).
- Every `{{#if}}`/`{{#each}}` must have a matching close tag (`{{/if}}` / `{{/each}}`); the parser throws a descriptive error otherwise rather than silently producing bad output.

---

## Current Features

- Variable replacement (including dot-notation nested keys)
- Conditional blocks (`{{#if}}`)
- Loop support (`{{#each}}`), including nested loops and loops nested inside conditions
- AST generation
- Context resolution
- Unit testing

---

## Future Improvements

- `{{#if}} ... {{else}} ... {{/if}}` and comparison operators
- First-class partial templates (`{{> partialName}}`)
- HTML escaping
- Custom helper functions
- File-based template loading
- Template caching

---

## Test Coverage

The project includes unit tests for:

- Parser
- Renderer
- Template Engine

Run all tests using:

```bash
npm test
```

---

## Learning Outcomes

This project demonstrates:

- TypeScript fundamentals
- Object-Oriented Programming
- SOLID principles
- Parser design
- Rendering engines
- Abstract Syntax Trees (AST)
- Unit testing with Jest
- Modular software architecture

---

## Author

Arosree Satapathy
