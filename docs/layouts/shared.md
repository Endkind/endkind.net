# Shared Layout Components

The `@components/Layout/Shared/` directory contains components that are reused by more than one layout family. These are rendered layout components rather than general-purpose utilities.

## Padding

`@components/Layout/Shared/Padding.vue` provides the responsive outer padding used by both `@components/Layout/Padded.vue` and `@components/Layout/TableOfContents/Padded.vue`.

Its padding is:

| Viewport       | Padding |
| -------------- | ------- |
| Default        | `p-4`   |
| `sm` and wider | `p-6`   |
| `lg` and wider | `p-8`   |

The component wraps its default slot and does not impose a maximum width. The TOC padded layout adds `pt-8 lg:pt-12` to that wrapper; the shared component itself only defines the common all-around padding.

Use the shared component through a layout when possible, rather than duplicating these classes in page markup. This keeps the standard padded layout and the TOC padded layout consistent. For the full layout selection guide, see [Standard layouts](./standard.md) and [Table-of-contents layouts](./table-of-contents.md).
