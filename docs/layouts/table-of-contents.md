# Table-of-Contents Layouts

Table-of-contents layouts build on the [standard `Default` layout](./standard.md), so they provide the shared navbar and footer. The navigation is rendered once as part of the layout; pages should not add another navbar, footer, or section-navigation component around it.

## Variants

| Component                                         | Content behavior                                                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `@components/Layout/TableOfContents/Default.vue`  | Adds no content padding or width limit. Use it when the page manages its own content layout.                |
| `@components/Layout/TableOfContents/Padded.vue`   | Uses shared responsive padding `p-4 sm:p-6 lg:p-8`, adds `pt-8 lg:pt-12`, and does not limit content width. |
| `@components/Layout/TableOfContents/Centered.vue` | Uses a `max-w-5xl` document column with responsive padding and desktop positioning.                         |

The layouts do not add spacing between the page's sections; define that spacing in the page itself. `Default` places all root nodes passed into its slot inside one content column. This lets a page provide separate root elements such as a `header` and an `article` without either being placed in the navigation column.

## Navigation behavior

On small screens, the navigation appears above the page content. From the `lg` breakpoint it becomes a sticky sidebar beside the content. The sidebar adjusts its available height to the navbar, viewport, and visible footer, and observes layout size changes so this boundary stays current after content reflows. It has rounded corners on smaller screens and square corners on desktop, and is omitted when printing. The navbar is also hidden for print by the standard shell. `SectionNavigation` provides its accessible landmark name using the shared localized `common.tableOfContents` text.

## Configuration

All three layouts require one prop:

- `groups`: a readonly array of `SectionNavigationGroup` values.

`SectionNavigationGroup` and `SectionNavigationEntry` are defined in `@components/SectionNavigation/types`. Each group has a localized `titleKey` and an `entries` list. Each entry has an `id` matching the target element's DOM `id`, a localized `titleKey`, and may include an icon or nested `children`. Icons use the existing `NavigationIcon` type. Keep target IDs unique and make the configuration match the IDs on the page.

The shared navigation component resolves title keys through Vue I18n, links to the matching sections, tracks the active section while scrolling, and supports nested entries. Section links use smooth scrolling unless the visitor has requested reduced motion.

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Layout from '@components/Layout/TableOfContents/Centered.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

const { t } = useI18n()

const groups: readonly SectionNavigationGroup[] = [
  {
    titleKey: 'guide.navigation.basics',
    entries: [
      { id: 'overview', titleKey: 'guide.sections.overview.title' },
      {
        id: 'setup',
        titleKey: 'guide.sections.setup.title',
        children: [{ id: 'requirements', titleKey: 'guide.sections.requirements.title' }],
      },
    ],
  },
]
</script>

<template>
  <Layout :groups="groups">
    <header>
      <h1>{{ t('guide.title') }}</h1>
    </header>
    <article>
      <section id="overview">
        <!-- Section content -->
      </section>
      <section id="setup">
        <!-- Section content -->
      </section>
      <section id="requirements">
        <!-- Nested section content -->
      </section>
    </article>
  </Layout>
</template>
```

Keep the group and entry titles in the project's translation files and keep section content and inter-section spacing in the page. For the shared responsive padding used by the padded variant, see [Shared layout components](./shared.md).
