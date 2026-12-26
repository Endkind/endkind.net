# Typography Guidelines

## Core Principle

The website uses the two existing typefaces **Inter** and **JetBrains Mono**.

Inter is the default typeface across the website. JetBrains Mono is used selectively for headings, technical content, and visual accents.

The choice of typeface is determined by the function and meaning of the content, rather than solely by its length or the component in which it appears.

## Inter

Inter is primarily used for:

- Body text and paragraphs
- Descriptions and explanations
- Navigation and menus
- Buttons and links
- Form labels and placeholders
- Natural language input fields
- Breadcrumbs
- Tabs and dropdown menus
- Table headers
- Non-technical table content
- Help, error, and system messages
- Blog articles and documentation text
- Comments and messages
- Legal content
- Usernames
- General status labels

## JetBrains Mono

JetBrains Mono is primarily used for:

- Headings (`h1` through `h6`)
- Card and modal titles
- Logo and brand name
- Badges and tags
- Highlighted statistics and key metrics
- Dates and times outside body text
- Version numbers
- Status codes
- Technical identifiers and UUIDs
- IP addresses and ports
- URLs and API endpoints when displayed as technical values
- File names and file paths
- Technical configuration values
- Technical input fields and their placeholders
- Source code, commands, and console output
- Keyboard shortcuts

## Component-Specific Guidelines

| Component      | JetBrains Mono               | Inter                               |
| -------------- | ---------------------------- | ----------------------------------- |
| Card           | Title, tags, metrics         | Description, actions                |
| Modal          | Title                        | Content, actions                    |
| Form           | Technical input values       | Labels, help text, natural language |
| Blog article   | Headings, dates and times    | Article content                     |
| Documentation  | Headings, technical content  | Explanations                        |
| Dashboard      | Headings, metrics            | Labels, descriptions                |
| Notification   | Timestamps, status codes     | Message content                     |
| Search results | Technical paths, tags        | Text excerpts                       |
| FAQ            | Headings                     | Questions and answers               |
| Table          | Technical values             | Table headers, non-technical values |
| Footer         | Section headings, brand name | Navigation, descriptions            |

Semantic headings and technical content generally retain their designated typeface within these components.

## Global CSS Rules

The global CSS configuration defines the following defaults:

| Element                      | Typeface                |
| ---------------------------- | ----------------------- |
| Default typeface             | Inter                   |
| `h1` through `h6`            | JetBrains Mono          |
| `code`, `pre`, `kbd`, `samp` | JetBrains Mono          |
| All other elements           | Normal font inheritance |

The following Tailwind CSS utilities are available for explicit typeface selection:

- `font-sans` for Inter
- `font-mono` for JetBrains Mono

The global CSS rules apply independently of the active daisyUI theme.

## General Rules

- Prefer global font inheritance.
- Apply font utility classes only when the inherited typeface differs from the intended typeface.
- Technical content generally uses JetBrains Mono regardless of its surrounding content.
- Regular numbers, prices, quantities, dates, and times within body text inherit the typeface of the surrounding text.
- Links generally inherit the typeface of their surrounding content unless they represent technical values themselves.
- Both typefaces may be combined within a single component according to their respective functions.
- Semantic HTML structure must not be changed solely to achieve a desired typographic appearance.
- Prefer the default font sizes, font weights, letter spacing, and line heights provided by Tailwind CSS and daisyUI. Override them only when necessary.
- Deviations from these guidelines are permitted when justified by design or functional requirements.
- Additional typefaces must not be introduced without prior approval.

**Core principle:** Inter for the general user interface and reading-oriented content. JetBrains Mono for headings, technical content, and intentional visual accents.
