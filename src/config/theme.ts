import themeOrder from 'daisyui/functions/themeOrder'

export type ThemeName = (typeof themeOrder)[number]

export interface DaisyUiThemeConfig {
  themes: ThemeName[]
  defaultTheme: ThemeName
  darkTheme: ThemeName
}

interface ThemeOption {
  name: string
  flags: Set<string>
}

function parseThemeOptions(options: string): ThemeOption[] {
  return options
    .replace(/^\[|\]$/gu, '')
    .split(',')
    .map((option) => {
      const [name = '', ...flags] = option
        .trim()
        .replace(/^['"]|['"]$/gu, '')
        .split(/\s+/u)
      return { name, flags: new Set(flags) }
    })
}

export function getDaisyUiThemeConfig(styleSource: string): DaisyUiThemeConfig {
  const source = styleSource.replace(/\/\*[\s\S]*?\*\//gu, '')
  const pluginOptions = source.match(/@plugin\s+["']daisyui["']\s*(?:\{([\s\S]*?)\})?/u)?.[1]
  if (pluginOptions === undefined) {
    return { themes: [], defaultTheme: 'light', darkTheme: 'light' }
  }

  const configuredThemes = pluginOptions.match(/\bthemes\s*:\s*([^;}]+)/u)?.[1]?.trim()
  const themeOptions =
    configuredThemes === undefined
      ? parseThemeOptions('light --default, dark --prefersdark')
      : configuredThemes === 'all'
        ? themeOrder.map((name) => ({
            name,
            flags: new Set(
              name === 'light' ? ['--default'] : name === 'dark' ? ['--prefersdark'] : [],
            ),
          }))
        : configuredThemes === 'false'
          ? []
          : parseThemeOptions(configuredThemes)
  const configuredThemeNames = new Map(themeOptions.map(({ name, flags }) => [name, flags]))
  const themes = themeOrder.filter((theme) => configuredThemeNames.has(theme)) as ThemeName[]
  const defaultTheme =
    themes.find((theme) => configuredThemeNames.get(theme)?.has('--default')) ??
    themes[0] ??
    'light'
  const darkTheme =
    themes.find((theme) => configuredThemeNames.get(theme)?.has('--prefersdark')) ?? defaultTheme

  return { themes, defaultTheme, darkTheme }
}
