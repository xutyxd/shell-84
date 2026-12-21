# Shell 84 workspace

Source of [`@xutyxd/shell-84`](projects/shell-84/README.md), Angular components for the Bia
cassette identity design system, built on `@angular/cdk`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run storybook` | Storybook on http://localhost:6006 with every component, the docs and the reference pages |
| `npm test` | Unit tests (Vitest + jsdom) |
| `npm run build` | Builds the library into `dist/shell-84` and compiles `theme.css` |
| `npm run fonts` | Downloads the fonts again into `projects/shell-84/fonts` (only needed to change them) |
| `npm run build-storybook` | Static Storybook in `storybook-static` |

## Publishing

Releases are automated with [semantic-release](https://semantic-release.gitbook.io) in
`.github/workflows/main.yml`: every push to `main` runs the tests, builds `dist/shell-84` and, if
there are releasable commits, publishes the new version to npm (with provenance) and creates the
tag and GitHub release. Pushes to `develop` publish prereleases on the `next` dist-tag.

- Commits must follow [Conventional Commits](https://www.conventionalcommits.org): `fix:` → patch,
  `feat:` → minor, `feat!:` or `BREAKING CHANGE:` → major. `chore:`, `docs:`, etc. do not release.
- The version in `projects/shell-84/package.json` is a placeholder; semantic-release computes it
  from the git tags and writes it only into `dist/shell-84/package.json`.
- Authentication: an `NPM_TOKEN` repository secret (granular token with publish rights), or npm
  trusted publishing for this repo and workflow (then the secret is not needed).

Manual publish (first release, or emergencies): `npm run build && npm publish dist/shell-84`.

## Layout

```
projects/shell-84/
  styles/            tokens, mixins and the theme (compiled to theme.css)
  fonts/             bundled woff2 files and fonts.css
  core/              theme service, intl, option, date adapter, error state
  <component>/       one secondary entry point per component: code, scss, stories and specs
  docs/              Introduction and Foundations (MDX) and the reference page stories
  .storybook/        Storybook config (toolbar switch for light/dark)
refs/                the Bia design references (HTML screens and the design system)
```

## Conventions

- Components are standalone and OnPush, and use signal inputs. Styles use `ViewEncapsulation.None`
  with `s84-` classes, so apps can restyle them.
- Behavior comes from the CDK (overlay, a11y, menu, listbox, stepper, table, tree, dialog). The
  public API mirrors Angular Material.
- Colors are only ever `--s84-*` tokens written with `light-dark()`. Avoid hard-coded colors in
  component styles.
