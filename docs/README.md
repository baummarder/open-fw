# OpenFW Documentation

This directory contains project-wide documentation. All documentation in this repository is written in English.

## Repository structure

```text
open-fw/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── config.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── labels.md
│   └── workflows/
│       └── quality.yml
├── assets/                 # Website graphics, GitHub, docs search and project sync scripts
├── docs/                   # Project-wide documentation (this directory)
│   ├── README.md           # Documentation index and repository structure
│   ├── projects.md         # Project index and status vocabulary
│   ├── licensing.md        # Licensing guidance
│   ├── platform.md         # Community, Archive, upload and Discord concept (implemented vs. planned)
│   └── local-development.md # Local preview, editing and validation guide
├── projects/               # One directory per OpenFW project
│   ├── README.md           # How to add and structure a project
│   ├── panacore/
│   └── hellfireos/
├── scripts/
│   └── check-site.py       # Standard-library repository consistency checks
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CNAME                   # GitHub Pages custom domain
├── CHANGELOG.md            # Curated verified update record
├── LICENSE                 # GNU AGPL-3.0 (applies to this website repository)
├── README.md
├── 404.html                # Custom not-found page
├── about.html              # About OpenFW and principles
├── archive.html            # OpenFW Archive preview (Coming Soon, illustrative)
├── community.html          # Community landing page (Discord planned)
├── contributing.html       # Contribution areas and roles
├── docs.html               # Documentation hub (with client-side search)
├── index.html              # Static website entry point
├── knowledge-base.html     # Knowledge Base index (with client-side search)
├── manifesto.html          # OpenFW Manifesto (principles and philosophy)
├── devices.html            # Device Database (searchable catalog)
├── devices/                # Device profile pages
├── knowledge/              # Knowledge Base article Markdown files
├── knowledge.json          # Knowledge Base article metadata (categories, articles, cross-references)
├── devices.json            # Device Database structured metadata (stable device IDs)
├── projects.json           # Single source of truth for website project metadata
├── style.css               # Shared website styles
└── updates.html            # Changelog and GitHub activity
```

## Website project metadata

`projects.json` holds the verified metadata used by the homepage project cards and the
individual project guide pages (`assets/projects.js` syncs `data-project` / `data-field`
elements). Static HTML on those pages mirrors `projects.json` so the website remains
accurate without JavaScript. When adding a project, update `projects.json`, the matching
HTML pages, and [docs/projects.md](projects.md) together.

## Documentation index

| Document | Purpose |
| --- | --- |
| [docs/projects.md](projects.md) | Overview of OpenFW projects, their status, and rules for adding new ones |
| [docs/licensing.md](licensing.md) | Comparison of AGPL-3.0, GPL-3.0, and Apache-2.0 and how OpenFW intends to use them |
| [docs/platform.md](platform.md) | Community structure, OpenFW Archive concept, future upload/moderation architecture, Discord plan, and implemented-vs-planned status |
| [docs/local-development.md](local-development.md) | Requirements, local preview, editing, project metadata, and validation |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | How to report issues and contribute changes |
| [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) | Community expectations and reporting |
| [SECURITY.md](../SECURITY.md) | Private vulnerability reporting |
| [.github/labels.md](../.github/labels.md) | Label vocabulary used for issues and pull requests |
| [projects/README.md](../projects/README.md) | Conventions for project directories and documentation |

## Documentation principles

- **Be accurate.** Do not publish technical findings, features, milestones, or progress unless they have actually been verified and documented.
- **Use consistent status labels.** Status values are defined in [docs/projects.md](projects.md). Keep them synchronized between documentation, project READMEs, and the website.
- **Keep indexes current.** When adding a document or project, link it from the relevant index (`docs/README.md`, `docs/projects.md`, and the website where applicable).
- **Use plain formats.** Markdown documentation works on GitHub without build tools or external dependencies.
- **Respect licenses.** Never relicense third-party code automatically. See [docs/licensing.md](licensing.md).
