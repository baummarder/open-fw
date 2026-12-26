# OpenFW Projects

Each OpenFW project lives in its own directory under `projects/` so that code, hardware notes, and documentation can grow independently of the website.

## Recommended layout

```text
projects/<project-name>/
├── README.md       # Overview, status, target, license statement, documentation links
├── LICENSE         # Present once a license is chosen; otherwise state "not yet specified" in README.md
└── docs/
    ├── README.md   # Documentation index and planned document structure
    └── status.md   # Honest status statement; updated only when facts change
```

Projects may add source directories, build instructions, or additional documents as they develop. Keep the layout simple and avoid adding files that describe work which has not happened.

## Conventions

- Use the status vocabulary from [docs/projects.md](../docs/projects.md).
- Keep the status in `docs/status.md`, the project `README.md`, the central project index, and the website consistent.
- Write all documentation in English.
- Do not publish technical findings, feature lists, milestones, or progress unless they are verified and backed by material in the repository.
- Choose a project license deliberately and document it; see [docs/licensing.md](../docs/licensing.md). Never relicense third-party code automatically.
- When adding a project, link it from [docs/projects.md](../docs/projects.md) and, for public listing, the Projects section of `index.html`.

## Current projects

| Project | Status | Target |
| --- | --- | --- |
| [PanaCore](panacore/README.md) | In Development | Panasonic DMP-BDT310EG |
| [HellFireOS](hellfireos/README.md) | Planned | Amazon Fire TV Box (Bueller) |
