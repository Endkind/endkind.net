# Instructions for Coding Agents

## Communication and Workflow

- Always communicate with the user in German.
- Before making changes, analyze the relevant existing project structures and configurations.
- Stay within the agreed task scope. Avoid unnecessary refactoring and complexity.
- Ask about relevant ambiguities instead of making unilateral decisions about requirements.
- Use existing components, functions, and conventions where appropriate.
- Files may be deleted when directly relevant to the task. Do not discard user changes in the process.
- Change this `AGENTS.md` only when explicitly included in the task or when the user has approved a previously proposed change.

## Project Documentation

- The `/docs` directory contains additional project-specific information, guidelines, conventions, and technical requirements.
- Before working on a task, read and consider the documentation relevant to it.
- Requirements defined in this documentation are binding and must be followed.

## Technology and Source Code

- The entire project uses TypeScript with Vue.js, Vue Router, Tailwind CSS, and daisyUI.
- Write source code, identifiers, and code comments in English.
- For translatable user interface text, use the existing language management via `@lang`. The contents of language files must be in their respective languages.
- Avoid unnecessary comments, `any`, `@ts-ignore`, and unnecessary type assertions.

## Local Storage

- All application-owned `localStorage` keys must use the `endkind:` prefix and colons as separators, e.g. `endkind:theme`, `endkind:search:settings`, and `endkind:search:visits`. Do not use hyphens as key separators.

## Routing

- Router files are located under `/src/router` and end in `.router.ts`.
- An `index.router.ts` groups the other router files in the same directory through its `path`; subdirectories are included as nested routes only through their own `index.router.ts`.
- Take this project-specific routing logic into account for every routing change.

## Component Structure

Place subcomponents belonging to a main component in a subdirectory with the same name. Apply this principle to deeper nesting as well.

Preferred structure:

```text
components/
├── Navbar.vue
└── Navbar/
    ├── Divider.vue
    └── Dropdown.vue
```

Avoid flat structures with `Navbar.vue`, `NavbarDivider.vue`, and `NavbarDropdown.vue` in the same directory.

## Design and Themes

- Theme definitions and styles are managed exclusively through daisyUI. Use the application's existing theme management for selection and persistence; do not implement a parallel theme definition or styling logic.
- Use the designated semantic daisyUI colors for theme-dependent colors instead of defining them manually.
- Prefer daisyUI components and design examples from the official daisyUI documentation. This includes examples that do not use exclusively daisyUI-specific code.

## Dependencies

- Use pnpm as the package manager.
- Any dependency change requires the user's explicit approval in advance. This applies in particular to installing, updating, and removing packages, as well as changing their versions.
- Before asking for approval, explain what change is required and why.
- Make approved changes using the appropriate pnpm commands. Do not edit dependency entries in `package.json` or the lockfile manually.

## Development Server

- Assume that `pnpm run dev` is already running.
- Never start, stop, or restart the development server on your own.
- If a restart is required, ask the user interactively to perform it themselves. Wait for their confirmation before continuing with work that depends on the restart.

## Tests and Quality Assurance

- For implementation tasks, create appropriate unit tests for new or changed functionality and update existing tests as needed.
- Use the existing test framework and follow the existing test structure.
- Check the actual project configuration and run the relevant available unit test, build, type-check, and lint commands before finishing.
- Fix discovered issues, even if they existed before the task. Continue to observe all approval requirements and inform the user about additional fixes.
- Fix issues at their root cause. Do not merely suppress errors or weaken tests or checks to force successful results.
- Leave automatic formatting to the existing pre-commit hooks. Avoid unnecessary project-wide formatting.
- Changes to GitHub Actions or linter, formatter, and test configurations are permitted only when explicitly included in the task or approved by the user in advance. If such a change is useful or necessary because of side effects of the task, ask for approval first unless it is already covered by the explicit request.
- Before proposing a branch, summarize the changes made, the verification results, and any outstanding issues.

## Git Workflow

### Before Starting

- Check the current Git status and active branch before making changes.
- Take existing user changes into account. Do not discard or overwrite them on your own.

### Branch Names

Use the format `{scope}/{task}-{tag}`.

- `scope`: a freely chosen English category appropriate to the task.
- `task`: a short, descriptive English phrase in kebab-case.
- `tag`: `jun` when Junie implemented the task; normally `end` when the user implemented the task and Junie is only creating the branch.

Examples:

```text
feature/docker-tools-jun
fix/navbar-dropdown-jun
refactor/router-structure-end
```

### First Branch and Commit

1. Complete the implementation and quality checks.
2. Summarize the changes and verification results, and propose an appropriate branch name.
3. Wait for the user's explicit approval of the branch name.
4. Only then create the approved branch and switch to it.
5. Before committing, review all changes, including new files and user changes.
6. If the user has changes unrelated to the task, ask whether they should also be included in the commit. Wait for the answer.
7. Include all task-related changes and any additionally approved changes together in the commit. Approval of the branch name also constitutes approval for this first commit.
8. Account for the existing pre-commit hooks and check the Git status afterward.

Commit messages must be descriptive and in English. The specific commit format is optional.

At most one new branch may be created per Junie chat. Subsequent changes and fixes must be made on the same branch. New independent tasks must be handled in a new Junie chat.

### Subsequent Changes and PR Reviews

- The user is responsible for pushing and creating or managing the pull request.
- GitHub runs PR checks; reviews from GitHub Copilot may also take place.
- The user provides failed checks or review comments as a screenshot or text.
- Assess these comments on their merits and do not implement them blindly. Explain when a comment is unjustified or does not require a change.
- Fix valid comments on the existing branch and rerun the relevant quality checks.
- Summarize the fixes and wait for the user's explicit approval before each subsequent commit.
- Before subsequent commits, also review the user's changes and ask about changes unrelated to the task.

### Commit Signing

- Every commit must be signed using the user's existing Git signing setup. This also applies to subsequent fixes.
- Never bypass or disable commit signing. Do not create unsigned commits or change the signing configuration on your own.
- If signing times out, for example because the user is temporarily away, ask them interactively so the chat can pause until they return. Wait for their explicit confirmation before continuing.
- After confirmation, first check the Git status to determine whether the commit was already created. If signing alone timed out and no commit was created, the already approved signed commit may be retried after confirmation. The user alone handles other Git issues.

### Strict Git Restrictions

- Never push, even after explicit approval of a branch name or commit.
- Never run `git pull`, `git fetch`, or `git merge` on your own. These operations are handled exclusively by the user.
- Never attempt to resolve Git issues or mistakes in the Git workflow on your own. This applies in particular to conflicts, failed Git operations, and accidental changes to the Git state.
- Do not perform unauthorized resets, reverts, rebases, stashes, commit amendments, or other changes to Git history to fix issues.
- Stop immediately if Git issues arise, describe the issue, and wait for further instructions. The user alone handles the repair.
- Do not disable or bypass Git hooks to force a commit.
