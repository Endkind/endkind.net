# Standard Layouts

The standard layouts provide the shared page shell with a navbar and footer. Choose the component by its import path and render it as `Layout`; layouts are not selected through a variant prop.

```vue
<script setup lang="ts">
import Layout from '@components/Layout/Padded.vue'
</script>

<template>
  <Layout>
    <!-- Page content -->
  </Layout>
</template>
```

## Layout choices

| Component                         | Use when                                                                 | Content behavior                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `@components/Layout/Default.vue`  | The page needs the shared shell and will manage its own content spacing. | Adds no content padding or maximum width. Its full-height flex layout keeps the footer at the bottom when the page is short. |
| `@components/Layout/Padded.vue`   | The page needs consistent responsive padding without a width limit.      | Builds on `Default` and applies the shared `p-4 sm:p-6 lg:p-8` padding.                                                      |
| `@components/Layout/Centered.vue` | The page needs a centered, width-limited content area.                   | Builds on `Default` with `max-w-6xl`, responsive padding, and `space-y-8` between direct slot children.                      |

All three layouts render exactly one navbar and one footer around the page content. The navbar is hidden when printing. `Default` does not add padding or constrain the width, so it is suitable when the page requires custom content layout. `Padded` and `Centered` apply their spacing only to the main content, not to the navbar or footer.

`Padded` uses the shared padding component described in [Shared layout components](./shared.md). `Centered` defines its own width and spacing because its layout differs from the shared padding wrapper.

## Page-owned spacing

The layouts control the page shell and outer content treatment. Spacing between sections or elements inside the page remains the page's responsibility, except for `Centered`, which adds `space-y-8` between its direct slot children. Avoid repeating a layout's outer padding in the page itself.
