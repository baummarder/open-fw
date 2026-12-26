# Projects

OpenFW hosts independent research and development efforts in open software, custom firmware, operating-system components, and technical tooling. This document is the authoritative index of projects and their status.

## Project index

| Project | Status | Target | Documentation | License |
| --- | --- | --- | --- | --- |
| [PanaCore](../projects/panacore/README.md) | In Development | Panasonic DMP-BDT310EG | [README](../projects/panacore/README.md), [docs](../projects/panacore/docs/README.md) | Per-project license (not yet specified) |
| [HellFireOS](../projects/hellfireos/README.md) | Planned | Amazon Fire TV Box (Bueller) | [README](../projects/hellfireos/README.md), [docs](../projects/hellfireos/docs/README.md) | Per-project license (not yet specified) |

The website at [open-fw.is-a.software](https://open-fw.is-a.software/) reflects these projects and statuses. Status must stay consistent across the website and documentation.

## Status vocabulary

Use one of the following values when describing a project:

| Status | Meaning |
| --- | --- |
| `Planned` | The project is defined as an idea or goal. No implementation work has been documented yet. |
| `In Development` | Work is underway, including research, experimentation, or implementation. |
| `Active` | The project has a usable result and continues to be maintained. |
| `On Hold` | Work is temporarily paused. |
| `Archived` | Work has ended; the project is kept for reference only. |

Only `Planned` and `In Development` are currently assigned to OpenFW projects. Other values exist so future projects can be described consistently.

## Adding a project

1. Create `projects/<project-name>/` following the layout in [projects/README.md](../projects/README.md).
2. Add a `README.md` with a clear, factual description, target hardware or platform, status, and license information (or an explicit note that no license has been assigned yet).
3. Add a `docs/` directory with a documentation index and a status document.
4. Add a row to the table above and, if the project should be listed publicly, add its verified metadata to `projects.json`, a card with matching `data-project` / `data-field` hooks to the Projects section of `index.html`, and a matching guide page in `projects/`.
5. Do not add feature lists, screenshots, changelogs, or milestones until there is something real to document.

## Scope and honesty

OpenFW publishes what exists, not what is hoped for. A project description may state its intent and target platform, but must not imply that a capability works, that a release exists, or that progress has been made without verifiable material in the repository. See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution expectations.
