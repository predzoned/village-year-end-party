<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->
[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/predzoned/village-year-end-party">
    <!-- TODO: add a logo at public/logo.png, then uncomment -->
    <!-- <img src="public/logo.png" alt="Logo" width="80" height="80"> -->
  </a>

  <h3 align="center">Village Year-End Party</h3>

  <p align="center">
    Check in families, then draw the gift exchange and raffle winners fairly.
    <br />
    <a href="./AGENTS.md"><strong>Read the conventions »</strong></a>
    <br />
    <br />
    <a href="https://github.com/predzoned/village-year-end-party/issues/new?labels=bug">Report Bug</a>
    &middot;
    <a href="https://github.com/predzoned/village-year-end-party/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#architecture">Architecture</a></li>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#claude-code-plugins">Claude Code plugins</a></li>
      </ul>
    </li>
    <li>
      <a href="#usage">Usage</a>
      <ul>
        <li><a href="#scripts">Scripts</a></li>
        <li><a href="#layout">Layout</a></li>
        <li><a href="#how-a-request-flows">How a request flows</a></li>
        <li><a href="#add-a-slice">Add a slice</a></li>
        <li><a href="#reach-another-slice">Reach another slice</a></li>
        <li><a href="#move-the-api-out-of-nextjs">Move the API out of Next.js</a></li>
        <li><a href="#swap-the-storage">Swap the storage</a></li>
        <li><a href="#import-rules">Import rules</a></li>
        <li><a href="#agent-setup">Agent setup</a></li>
        <li><a href="#security">Security</a></li>
      </ul>
    </li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## About The Project

<!-- TODO: add a screenshot at public/screenshot.png and link it here -->

Check in families, then draw the gift exchange and raffle winners fairly.

An app for one evening: the village community's year-end party. Each family checks in at the booth computer, has its photo taken and says whether it brought a gift. Later the host spins a roulette for the gift exchange and the raffle, and the family's photo appears when its number comes up. It replaces drawing names or numbers from pieces of paper.

Read the full spec in [`docs/mvp-business-spec/`](./docs/mvp-business-spec/README.md).

The code is organized as **vertical slices**: one slice = one bounded context (one area of the business, such as `attendance` or `raffle`). Each slice owns its contracts, domain rules, use cases, infrastructure and UI. Nothing outside a slice knows how it works inside.

Inside each slice, **clean architecture** keeps the business rules in plain TypeScript, separate from the database and the UI. That makes the rules easy to test without a database, and lets you swap storage or move the API out of Next.js later without rewriting them.

The folder rules are enforced by Biome, so the structure stays intact as the project grows.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Architecture

**The big picture.** `src/` has three parts. `app/` holds the pages, `features/` holds one folder per business area, and `kernel/` holds small generic tools anyone can use. Arrows mean "uses".

```mermaid
%%{init: {"theme": "base", "themeVariables": {"lineColor": "#64748b", "textColor": "#334155", "primaryTextColor": "#0f172a", "edgeLabelBackground": "#ffffff", "clusterBkg": "#f8fafc", "clusterBorder": "#94a3b8", "titleColor": "#334155"}}}%%
flowchart TB
    app["<b>app/</b><br/>Pages and URLs<br/><i>routing only, no logic</i>"]

    subgraph features["features/ · one folder per business area"]
        direction LR
        orders["<b>raffle/</b><br/>prizes and winners"]
        users["<b>attendance/</b><br/>families, photos, gifts"]
    end

    kernel["<b>kernel/</b><br/>Small generic tools<br/><i>UI kit, auth, http helpers</i>"]

    app -->|"shows"| features
    app --> kernel
    features -->|"uses"| kernel
    orders -.->|"asks through an interface"| users

    classDef entry fill:#e2e8f0,stroke:#475569,color:#0f172a
    classDef slice fill:#dcfce7,stroke:#16a34a,color:#0f172a
    classDef shared fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-dasharray:4 3
    class app entry
    class users,orders slice
    class kernel shared
```

**Inside one slice.** Every slice has the same layers. A request comes in from the top, and the business rules sit at the bottom, where nothing else can reach in and change them.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"lineColor": "#64748b", "textColor": "#334155", "primaryTextColor": "#0f172a", "edgeLabelBackground": "#ffffff", "clusterBkg": "#f8fafc", "clusterBorder": "#94a3b8", "titleColor": "#334155"}}}%%
flowchart TB
    subgraph ways["Two ways in"]
        direction LR
        browser(["<b>Browser</b><br/>a form in ui/ is submitted"])
        page(["<b>app/…/page.tsx</b><br/>a page is opened"])
    end

    subgraph slice["features/attendance/"]
        queries["<b>ui/queries.ts</b><br/>the UI's only door to the server"]
        actions["<b>actions.ts</b><br/>checks the input, then passes it on"]
        server["<b>server.ts</b><br/>plugs the pieces together"]
        application["<b>application/</b><br/>use cases · <i>“check in a family”</i>"]
        domain["<b>domain/</b><br/>business rules · <i>“a number is never reused”</i>"]
        infra["<b>infra/</b><br/>database, ids, outside APIs"]
    end

    browser -->|"saves data"| queries --> actions --> server
    page -->|"loads data"| server
    server --> application --> domain
    server -.->|"picks which one"| infra
    infra -.->|"fulfils the interfaces of"| domain

    classDef entry fill:#e2e8f0,stroke:#475569,color:#0f172a
    classDef transport fill:#dbeafe,stroke:#2563eb,color:#0f172a
    classDef root fill:#ede9fe,stroke:#7c3aed,color:#0f172a
    classDef core fill:#dcfce7,stroke:#16a34a,color:#0f172a
    classDef tech fill:#fef3c7,stroke:#d97706,color:#0f172a
    class browser,page entry
    class queries,actions transport
    class server root
    class application,domain core
    class infra tech
```

How to read the colors:

* 🟦 **Blue: the way in.** It checks what comes in and passes it on. Swap it out to move the API out of Next.js.
* 🟪 **Purple: the wiring.** `server.ts` is the one place that decides which parts are used together, such as the in-memory store or a real database.
* 🟩 **Green: the business rules.** Plain TypeScript with no database, no React and no Next.js, so it is quick to test.
* 🟨 **Yellow: the technology.** It talks to databases and outside services, and can be swapped without touching the green parts.

`contracts/` (not drawn) holds the data shapes, checked with Zod, that every arrow above passes around.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![Next][Next.js]][Next-url]
* [![React][React.js]][React-url]
* [![TypeScript][TypeScript]][TypeScript-url]
* [![Tailwind CSS][TailwindCSS]][TailwindCSS-url]
* [![shadcn/ui][shadcn]][shadcn-url]
* [![Zod][Zod]][Zod-url]
* [![Biome][Biome]][Biome-url]
* [![Vitest][Vitest]][Vitest-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

Follow these steps to run the project on your computer.

### Prerequisites

* **Node.js 24.22.1 or newer** (or 22.23.4+ if you stay on Node 22, 26.12.1+ on Node 26). Older versions have a flaw that lets attackers run their own code on your server ([CVE-2026-111497](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)), so pnpm refuses to run on them. Download it from [nodejs.org](https://nodejs.org).
* **pnpm**. The exact version is pinned in `package.json`; Corepack installs it for you. Corepack ships with Node 22 and 24; on newer Node versions install it first with `npm install -g corepack`.
  ```sh
  corepack enable
  ```
* **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** and the **[Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)**. They run the database on your computer.
* **[Claude Code](https://claude.com/claude-code)** (optional). Only needed if you want the project's AI plugins; see [Claude Code plugins](#claude-code-plugins).

### Installation

1. Clone the repository
   ```sh
   git clone https://github.com/predzoned/village-year-end-party.git
   cd village-year-end-party
   ```
2. Install dependencies
   ```sh
   pnpm install
   ```
3. Create your local `.env` file from `.env.example`
   ```sh
   pnpm env:init
   ```
4. Open Docker Desktop, then start the app
   ```sh
   pnpm party:start
   ```
5. Open [http://localhost:3000](http://localhost:3000) in Chrome. To put it in its own window, open Chrome's menu and choose **Cast, save, and share > Install page as app**.

The first start downloads the database, so it needs internet. After that, everything works offline.

### Party night

1. Open Docker Desktop and run `pnpm party:start`. Leave that terminal open.
2. The first screen is the check-in screen; families can use it without a PIN.
3. **Staff area** asks for the staff PIN. The first time, it asks you to choose one, so do that before the first family arrives.
4. Add the raffle prizes under **Prizes**.
5. After a practice run, clear everything under **Settings**. The PIN stays.
6. Forgot the PIN? Run `pnpm pin:reset`, then choose a new one in the staff area. No party data is lost.

All data lives in a Docker volume on this computer. `docker compose down -v` deletes it for good. Use `pnpm db:start` and not `supabase start`, which would open the database to everyone on the same Wi-Fi.

### Claude Code plugins

Optional, only if you use Claude Code. `.claude/settings.json` lists the plugins this project uses, turns them on, and records the marketplaces they come from (a marketplace is a catalog of plugins). It does not download the plugins, so everyone does the steps below once per computer.

1. Open the repo root in VS Code (or start `claude` from the repo root), and trust the folder when Claude Code asks. Claude Code reads `.claude/settings.json` from the folder the session starts in and adds the marketplaces it lists for you.
2. Install each plugin with **project scope**, either way:
   * **Claude Code panel:** type `/plugins`, find the plugin, click **Install**, then pick **Install for this project**.
   * **VS Code terminal, at the repo root:**
     ```sh
     claude plugin install agent-skills@addy-agent-skills --scope project
     claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill --scope project
     claude plugin install superpowers@claude-plugins-official --scope project
     claude plugin install frontend-design@claude-plugins-official --scope project
     claude plugin install typescript-lsp@claude-plugins-official --scope project
     claude plugin install feature-dev@claude-plugins-official --scope project
     claude plugin install security-guidance@claude-plugins-official --scope project
     claude plugin install chrome-devtools-mcp@claude-plugins-official --scope project
     claude plugin install playwright@claude-plugins-official --scope project
     ```

   These plugins are already listed in `.claude/settings.json`, so the file should not change.

**To add a plugin to the project:**

1. If it comes from a marketplace that `.claude/settings.json` does not list yet, record that marketplace first. In the VS Code terminal, at the repo root:
   ```sh
   claude plugin marketplace add <owner>/<repo> --scope project
   ```
2. Install the plugin with project scope, the same way as step 2 above. This downloads it and adds `"<plugin>@<marketplace>": true` to `.claude/settings.json`.
3. Commit `.claude/settings.json`.
4. Each teammate (and each of your other computers) runs the same install command once. The committed entry turns the plugin on for them but does not download it.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE -->
## Usage

Read [`AGENTS.md`](./AGENTS.md) for the full conventions; this section is the quick tour.

### Scripts

```sh
pnpm party:start # start the database, build the app and serve it at http://localhost:3000
pnpm db:start   # start the database only (needed before pnpm dev)
pnpm pin:reset  # forget the staff PIN, so a new one can be set
pnpm dev        # start the dev server at http://localhost:3000
pnpm check      # Biome: lint + format, apply safe fixes
pnpm lint       # Biome: check only
pnpm format     # Biome: format only
pnpm test       # Vitest, runs every __tests__/ folder
pnpm test:watch # Vitest in watch mode
pnpm typecheck  # next typegen + tsc
pnpm build      # production build
pnpm start      # serve the production build
pnpm env:init   # create .env from .env.example
pnpm env:sync   # rewrite .env.example from .env (values replaced by placeholders)
pnpm env:check  # fail if .env.example is out of sync
pnpm doc:split <source.md> <out-dir> # split a long markdown file into one linked file per section, plus an index
```

### Layout

```
src/
├── app/                      # Next routing only, zero logic
│   ├── page.tsx              # the check-in screen, no PIN
│   ├── (auth)/unlock/        # set or enter the staff PIN
│   ├── (app)/…               # staff pages: attendance, gift-exchange, raffle, draws, settings
│   └── api/photos/[number]/  # family photos, staff only
├── features/
│   ├── attendance/           # families, numbers, photos, gifts
│   ├── gift-exchange/        # who receives which gift
│   ├── raffle/               # prizes and winners
│   ├── staff-access/         # the staff PIN
│   └── party-reset/          # clears all party data
└── kernel/                   # small, generic, knows no slice
    ├── server/db/            # database connection; runExclusively() makes writes wait for each other
    ├── server/random/        # secure, even random numbers for the draws
    └── ui/                   # shadcn/ui components, the roulette and the confetti
supabase/migrations/          # the database tables, as SQL
compose.yaml                  # the database, reachable from this computer only
```

Every folder has its own `__tests__/` next to the code it tests. `application/` tests run against `infra/in-memory/`, so no database is needed.

### How a request flows

- **Page** `app/(app)/attendance/page.tsx` -> `getAttendance()` in `features/attendance/server.ts` -> `AttendanceService` -> `IFamilyRepository`.
- **Browser** `CheckInForm` -> `ui/queries.ts` -> `checkInFamilyAction()` in `actions.ts` (a Server Action) -> `checkInFamily()` in `server.ts`.
- `server.ts` returns `contracts/` types only, never domain objects or db rows. Domain errors are translated there into result types (see `CheckInResult`).
- Every staff page and every staff action checks the PIN itself with `features/staff-access`.

### Add a slice

1. Copy the folder shape of `features/raffle` (`contracts`, `domain`, `application`, `infra/in-memory`, `ui`, `actions.ts`, `server.ts`, `index.ts`, `ui.ts`). Nothing to configure: the Biome rules and the convention tests apply to every folder under `features/` automatically.
2. Add pages under `app/(app)/<slice>/`; they import only `@/features/<slice>/server`, `contracts` and `ui`. Writes from the browser go through `actions.ts`, reached via `ui/queries.ts`.

### Reach another slice

Define what you need as an interface in your own `domain/` (e.g. `raffle/domain/raffle-entry-list.ts`), implement it with an adapter in `raffle/infra/` that imports `@/features/attendance` (its `index.ts`), and wire the adapter in `raffle/server.ts`. `raffle/domain` and `raffle/application` never mention `attendance`.

### Move the API out of Next.js

Server Actions are used for now, but nothing depends on them except `actions.ts` and `ui/queries.ts`. To serve the API elsewhere, expose each `server.ts` function over HTTP (route handlers or a separate service), rewrite `ui/queries.ts` to call it with `fetch` using the same function signatures, and delete `actions.ts`. Components stay the same. `AGENTS.md` lists the rules that keep this cheap.

### Swap the storage

The slices store data with Drizzle in `features/<slice>/infra/drizzle/`. To use something else, add `features/<slice>/infra/<tech>/` and change one line in `server.ts`. The in-memory repository stays for tests.

### Import rules

Enforced by Biome (`noRestrictedImports` in `biome.json`):

| From | May import |
|---|---|
| `kernel/**` | `kernel/**` only |
| `features/X/**` | own slice (relative paths), `kernel/**`; other slices only via `features/Y` (index) or `features/Y/ui` |
| `features/X/contracts` | `zod` and sibling contracts only |
| `features/X/{domain,application}` | own `domain`, `contracts`, `zod`; no kernel, no React, no Next, no Node built-ins |
| `features/X/{infra,server.ts}` | no `kernel/ui`, no `ui/`, no `actions.ts`, no `routes.ts`; no `next/cache`, `next/headers`, `next/navigation` |
| `features/X/actions.ts` | `contracts/` and `server.ts` only; no `domain/`, `application/`, `infra/`, `ui/`, `kernel/ui` |
| `features/X/routes.ts` | like `actions.ts`, plus `infra/` (to verify webhook signatures) |
| `features/X/ui` | no `server.ts`, `application/`, `infra/`, `routes.ts`, `kernel/server`; only `ui/queries.ts` may import `actions.ts`, and it has no React |
| `features/X/index.ts` | re-exports from `./contracts`, `./domain`, `./server` only |
| `features/X/ui.ts` | re-exports from `./ui` only |
| `app/**` | `features/*/{server,routes,contracts,ui}`, `kernel/ui` |
| `app/_components/**` | `features/*` (index), `features/*/ui`, `kernel/ui` |

### Agent setup

`AGENTS.md` (and `CLAUDE.md`, which points to it) carries the conventions. `.claude/skills/` has `git-savvy`, `self-documenting-code` and `tactical-ddd`; `.claude/hooks/checks.mjs` runs format, lint, typecheck, tests and `env:check` before an agent finishes. `.claude/settings.json` turns on the project's Claude Code plugins; [Claude Code plugins](#claude-code-plugins) shows how to install them.

### Security

Installs are guarded against supply-chain attacks (package install scripts are blocked, brand-new releases wait 24 hours, and suspicious publishes are refused), and `pnpm audit --audit-level=high` checks for known vulnerabilities. CI (`.github/workflows/ci.yml`) runs lint, type checks, tests, the build and the audit on every pull request, and Dependabot proposes upgrades weekly. Two things are repository settings rather than files, so the owner sets them once by hand: GitHub's security features (Dependabot alerts and the like) and requiring CI to pass before merging. Both steps are in [`SECURITY.md`](./SECURITY.md#set-up-github-once-per-repository), which also covers what to do when a Next.js advisory comes out.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are welcome. If you have a suggestion that would make this project better, fork the repo and open a pull request, or open an issue with the label "enhancement".

1. Fork the project
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes using [Conventional Commits](https://www.conventionalcommits.org) (`git commit -m 'feat: add amazing feature'`)
4. Run `pnpm check`, `pnpm typecheck` and `pnpm test`
5. Push to the branch (`git push origin feat/amazing-feature`)
6. Open a pull request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

Frederick Angelo Peraman - [@predzoned](https://github.com/predzoned)
<!-- TODO: add an email or social handle if you want one listed -->

Project Link: [https://github.com/predzoned/village-year-end-party](https://github.com/predzoned/village-year-end-party)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
[contributors-shield]: https://img.shields.io/github/contributors/predzoned/village-year-end-party.svg?style=for-the-badge
[contributors-url]: https://github.com/predzoned/village-year-end-party/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/predzoned/village-year-end-party.svg?style=for-the-badge
[forks-url]: https://github.com/predzoned/village-year-end-party/network/members
[stars-shield]: https://img.shields.io/github/stars/predzoned/village-year-end-party.svg?style=for-the-badge
[stars-url]: https://github.com/predzoned/village-year-end-party/stargazers
[issues-shield]: https://img.shields.io/github/issues/predzoned/village-year-end-party.svg?style=for-the-badge
[issues-url]: https://github.com/predzoned/village-year-end-party/issues
[license-shield]: https://img.shields.io/github/license/predzoned/village-year-end-party.svg?style=for-the-badge
[license-url]: https://github.com/predzoned/village-year-end-party/blob/main/LICENSE

[Next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://react.dev/
[TypeScript]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[TailwindCSS]: https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[TailwindCSS-url]: https://tailwindcss.com/
[shadcn]: https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white
[shadcn-url]: https://ui.shadcn.com/
[Zod]: https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white
[Zod-url]: https://zod.dev/
[Biome]: https://img.shields.io/badge/Biome-60A5FA?style=for-the-badge&logo=biome&logoColor=white
[Biome-url]: https://biomejs.dev/
[Vitest]: https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white
[Vitest-url]: https://vitest.dev/
