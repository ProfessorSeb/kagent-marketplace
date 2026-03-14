# AgentHub — Architecture Blueprint

## Vision

AgentHub is a community-driven registry for AI agents and Kubernetes bots. It aims to be the simplest way to publish and discover AI agents — no CLI tools, no build systems, no complex publishing workflows. The target users are AI builders, vibe coders, DevOps engineers, and anyone who has built an agent and wants to share it with the world.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        GitHub Pages                             │
│                                                                 │
│   index.html ──fetch──► agents.json                            │
│   (static site)          (flat-file DB)                         │
│                                                                 │
└──────────────────────────────┬──────────────────────────────────┘
                               │ deployed on push to main
                               │
┌──────────────────────────────┴──────────────────────────────────┐
│                     GitHub Actions                               │
│                                                                  │
│   process-submission.yml          deploy-site.yml                │
│   ┌─────────────────────┐        ┌────────────────────┐         │
│   │ Issue opened with   │        │ Push to main        │         │
│   │ "agent-submission"  │        │ ► configure-pages   │         │
│   │ ► parse body        │        │ ► upload artifact   │         │
│   │ ► validate fields   │        │ ► deploy-pages      │         │
│   │ ► append agents.json│        └────────────────────┘         │
│   │ ► commit + push     │                                        │
│   │ ► comment + close   │                                        │
│   └─────────────────────┘                                        │
└──────────────────────────────┬──────────────────────────────────┘
                               │
┌──────────────────────────────┴──────────────────────────────────┐
│                     GitHub Issues API                            │
│                                                                  │
│   .github/ISSUE_TEMPLATE/submit-agent.yml                       │
│   Structured form → parsed by Actions                            │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### agents.json

The root-level JSON file serves as the database. It contains three top-level keys:

#### `agents` (array)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | yes | Random 8-character alphanumeric ID |
| `name` | string | yes | Human-readable display name |
| `slug` | string | yes | URL-safe lowercase identifier, derived from name |
| `author` | string | yes | GitHub username of the submitter |
| `author_github` | string | yes | Full GitHub profile URL |
| `description` | string | yes | One paragraph explaining what the agent does |
| `category` | enum | yes | One of: kubernetes, chatbot, devops, data, security, coding, mcp, other |
| `tags` | string[] | no | Lowercase tags for search and filtering |
| `source_type` | enum | yes | One of: github_repo, docker_image, helm_chart, npm_package, pip_package, raw_yaml |
| `source_url` | string | yes | URL to the source code or package |
| `docker_image` | string | no | Container image reference (e.g. ghcr.io/user/image:tag) |
| `install_command` | string | yes | One-liner install command |
| `downloads` | number | yes | Download/install count (starts at 0) |
| `stars` | number | yes | Star/upvote count (starts at 0) |
| `submitted_at` | string | yes | ISO 8601 datetime of submission |
| `verified` | boolean | yes | Whether a maintainer has reviewed and verified the agent |
| `featured` | boolean | yes | Whether the agent is highlighted in the UI |

#### `categories` (array)

Static list of category definitions with `id`, `label`, and `icon` fields.

#### `stats` (object)

Aggregate counters: `total_agents`, `total_downloads`, `last_updated`.

## Submission Flows

### Flow 1: GitHub Issue Form (primary)

1. User clicks "Publish" on the site
2. GitHub opens a pre-filled issue form (`.github/ISSUE_TEMPLATE/submit-agent.yml`)
3. User fills required fields: name, description, category, source type, source URL, install command
4. User submits the issue — auto-labeled `agent-submission`
5. `process-submission.yml` Action triggers:
   - Parses the structured issue body
   - Validates required fields
   - Generates ID and slug
   - Checks for duplicate slugs
   - Appends to agents.json
   - Commits the change
   - Comments with success message and link
   - Adds `approved` label and closes the issue
6. `deploy-site.yml` Action triggers on the push, deploys the updated site

### Flow 2: Pull Request

1. User forks the repo
2. Creates an `agent.yaml` file in `/submissions/` with this structure:

```yaml
name: My Agent Name
description: What it does...
category: kubernetes
source_type: docker_image
source_url: https://github.com/user/repo
docker_image: ghcr.io/user/image:tag
install_command: docker run ...
tags:
  - kubernetes
  - monitoring
```

3. Opens a pull request
4. Maintainer reviews and merges

### Flow 3: Docker Image

Same as Flow 1, but the user focuses on providing their Docker image reference and a `docker run` install command.

## Ranking System

Agents are ranked using a weighted score:

```
score = (stars × 4) + (downloads × 3) + (recency_bonus × 1.5) + (verified_bonus × 1.5)
```

Where:
- `recency_bonus = max(0, 100 - days_since_submission)` — agents less than 100 days old get a boost
- `verified_bonus = 100 if verified, 0 otherwise`

### Leaderboard Views

| View | Sort Logic |
|------|-----------|
| Trending | Full weighted score formula |
| Top Downloads | `downloads` descending |
| Top Rated | `stars` descending |
| Newest | `submitted_at` descending |

## GitHub Actions

### process-submission.yml
- **Trigger:** Issue opened with `agent-submission` label
- **Permissions:** `contents: write`, `issues: write`
- **Steps:** Checkout → Parse issue → Validate → Generate ID/slug → Check duplicates → Append JSON → Commit → Comment → Close

### deploy-site.yml
- **Trigger:** Push to `main` branch
- **Permissions:** `pages: write`, `id-token: write`
- **Steps:** Checkout → Configure Pages → Upload artifact → Deploy

## Site Pages

The site is built with Hugo and composed of partials. Sections:
1. **Navbar** — Logo, navigation links, Publish CTA
2. **Hero** — Headline, description, CTAs, animated stats
3. **Search & Filters** — Full-text search, category pills, sort tabs
4. **Agent Grid** — Responsive card grid with staggered animations
5. **Detail Modal** — Full agent info, install command with copy, source links
6. **Submit Section** — Three method cards for publishing
7. **Footer** — Credits and links

## Tech Stack Rationale

| Choice | Why |
|--------|-----|
| Hugo | Fast static site generator, data-driven templates, partials for maintainability |
| Vanilla JS | No framework overhead, no dependencies, works everywhere |
| GitHub Issues | Built-in forms, authentication, notification, and audit trail |
| GitHub Actions | Free CI/CD, runs on every trigger, full scripting capability |
| GitHub Pages | Free static hosting, automatic SSL, custom domains |
| Flat JSON file | No database to manage, version-controlled, human-readable |
| Google Fonts CDN | Fast font delivery with no self-hosting needed |

## File Structure

```
agenthub/
├── hugo.toml                           # Hugo configuration
├── content/
│   └── _index.md                       # Homepage content marker
├── data/
│   └── agents.json                     # Agent registry database (Hugo data source)
├── layouts/
│   ├── _default/
│   │   └── baseof.html                 # Base HTML template
│   ├── index.html                      # Homepage layout
│   └── partials/
│       ├── nav.html                    # Sticky navbar
│       ├── hero.html                   # Hero section with stats
│       ├── submit.html                 # Submit CTA section
│       ├── modal.html                  # Agent detail modal
│       └── footer.html                # Footer
├── assets/
│   └── css/
│       └── style.css                   # All styles (inlined by Hugo)
├── static/
│   └── js/
│       └── app.js                      # Client-side search, filter, sort, modal
├── README.md                           # Project overview
├── BLUEPRINT.md                        # This document
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── submit-agent.yml            # Structured submission form
│   └── workflows/
│       ├── process-submission.yml      # Issue → agents.json automation
│       └── deploy-site.yml             # Hugo build + GitHub Pages deployment
```

## Roadmap

### Phase 1: Launch (MVP)
- [x] Static site with search, filters, and sorting
- [x] Seed data with realistic example agents
- [x] GitHub Issue form for submissions
- [x] GitHub Action to process submissions
- [x] GitHub Pages deployment

### Phase 2: Automation
- [ ] Download tracking via click counter (localStorage + optional analytics)
- [ ] Star/upvote system via GitHub reactions on a tracking issue
- [ ] Automated verification checks (repo exists, has README, has license)
- [ ] PR-based submission processing action

### Phase 3: Community
- [ ] Agent detail pages (slug-based routing within SPA)
- [ ] Author profile pages
- [ ] Comments/reviews via GitHub Discussions
- [ ] "Collections" — curated lists of agents by theme
- [ ] Weekly "trending" newsletter via GitHub Actions + email

### Phase 4: Scale
- [ ] API layer (Cloudflare Workers or Vercel Edge Functions)
- [ ] Real download/star tracking with a lightweight backend
- [ ] Agent versioning and changelogs
- [ ] Dependency graphs between agents
- [ ] CLI tool: `agenthub publish` / `agenthub install`

## Differentiation

| Feature | AgentHub | Docker Hub | GitHub Marketplace |
|---------|----------|------------|-------------------|
| Publish in 60 seconds | Yes | No (build + push) | No (review process) |
| No account needed beyond GitHub | Yes | No (Docker account) | Yes |
| Community ranking | Yes | Partial (stars only) | No |
| AI/Agent focused | Yes | No (general containers) | No (general apps) |
| Zero infrastructure | Yes | No (registry infra) | No (marketplace infra) |
| Fully open source | Yes | No | No |
| Works with any source type | Yes (6 types) | Docker only | GitHub only |
