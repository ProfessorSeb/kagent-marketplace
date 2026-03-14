# AgentHub

**A community-driven hub to publish, discover, and rank AI agents and Kubernetes bots.** Think Docker Hub meets Product Hunt for AI agents. Publish your agent in under 60 seconds — no CLI, no build step, no complex workflows. Just fill a form and you're live.

**[Browse Agents](https://professorseb.github.io/agenthub)** | **[Publish Yours](https://github.com/professorSeb/agenthub/issues/new?template=submit-agent.yml)**

---

## Publish an Agent

### Option 1: Fill a Form (recommended)
1. Click **[Publish](https://github.com/professorSeb/agenthub/issues/new?template=submit-agent.yml)**
2. Fill out the form — name, description, category, install command
3. Submit. A GitHub Action adds your agent to the registry automatically
4. Your agent appears on the live site within minutes

### Option 2: Open a Pull Request
1. Fork this repo
2. Add an `agent.yaml` file to the `/submissions/` folder
3. Open a pull request

### Option 3: Docker Image
Same as Option 1 — just paste your Docker image reference in the form.

---

## Categories

| Category | Description |
|----------|------------|
| **Kubernetes Bots** | Operators, controllers, and cluster management agents |
| **Chatbots & Assistants** | Conversational AI, support bots, virtual assistants |
| **DevOps Agents** | CI/CD, incident response, deployment automation |
| **Data & Analytics** | ETL, data pipelines, analytics agents |
| **Security Agents** | Scanning, compliance, threat detection |
| **Coding Assistants** | Code review, generation, refactoring tools |
| **MCP Servers** | Model Context Protocol servers for AI assistants |
| **Other** | Everything else |

---

## Ranking

Agents are ranked by a weighted score:

- **Stars** (40%) — community upvotes
- **Downloads** (30%) — install clicks
- **Recency** (15%) — newer agents get a temporary boost
- **Verified** (15%) — maintainer-reviewed badge

Leaderboard views: Trending, Top Downloads, Top Rated, Newest.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Hugo static site — templates, partials, vanilla JS |
| Database | `data/agents.json` — flat JSON file in the repo |
| Submissions | GitHub Issues with structured form template |
| Automation | GitHub Actions — parse, validate, commit |
| Hosting | GitHub Pages (free) |
| Auth | GitHub (native — no custom auth) |
| Fonts | Google Fonts (JetBrains Mono, DM Sans) |

---

## Contributing

1. Fork the repo
2. Make your changes
3. Open a pull request

All contributions welcome — bug fixes, design improvements, new features.

---

## License

MIT
