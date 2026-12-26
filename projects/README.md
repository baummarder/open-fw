# OpenFW Projects

Each OpenFW project lives in its own directory under `projects/` so that code, hardware notes, and documentation can grow independently of the website.

## Recommended layout

```text
projects/<project-name>/
├── README.md       # Overview, status, target, license statement, documentation links
├── LICENSE         # Complete project license text when the project is eligible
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
- Use Apache-2.0 for OpenFW-owned project material when the relevant rights
  are available. Add the complete license text and document it in the project
  README. Never relicense third-party code automatically; see
  [docs/licensing.md](../docs/licensing.md).
- When adding a project, link it from [docs/projects.md](../docs/projects.md) and, for public listing, the Projects section of `index.html`.

## Current projects

| Project | Status | Target | License |
| --- | --- | --- | --- |
| [PanaCore](panacore/README.md) | In Development | Panasonic DMP-BDT310EG | Apache-2.0 |
| [HellFireOS](hellfireos/README.md) | Planned | Amazon Fire TV Box (Bueller) | Apache-2.0 |
