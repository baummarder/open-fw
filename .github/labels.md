# Label Documentation

Labels help categorize issues and pull requests in this repository. They are applied manually by maintainers; there is no automation or workflow configuration.

## Type

| Label | Color | Description | Use for |
| --- | --- | --- | --- |
| `bug` | `d73a4a` | Something is broken or incorrect | Website defects, broken links, documentation errors |
| `enhancement` | `a2eeef` | Proposal for an improvement or new content | Website features, new documentation, new project proposals |
| `documentation` | `0075ca` | Changes or requests concerning documentation | Docs, READMEs, project documentation, templates |
| `question` | `d876e3` | Needs clarification or discussion | Open questions that are not yet a bug or feature |

## Area

| Label | Color | Description | Use for |
| --- | --- | --- | --- |
| `website` | `0969da` | The static website and its assets | `index.html`, `style.css`, `assets/` |
| `repository` | `8250df` | Repository-wide organization and policies | Root docs, `.github/`, structure |
| `panacore` | `1f883d` | PanaCore project | Anything under `projects/panacore/` |
| `hellfireos` | `bf8700` | HellFireOS project | Anything under `projects/hellfireos/` |

## Status

Use the same vocabulary as [docs/projects.md](../docs/projects.md):

| Label | Color | Description | Use for |
| --- | --- | --- | --- |
| `planned` | `ededed` | Defined idea, no documented work yet | Planning discussions and planned projects |
| `in-development` | `54aeff` | Research or implementation is underway | Active project work |
| `on-hold` | `fbca04` | Temporarily paused | Issues or projects put on hold |
| `archived` | `e4e669` | Closed for reference only | Historical items |

## Community

| Label | Color | Description | Use for |
| --- | --- | --- | --- |
| `good first issue` | `7057ff` | Suitable for a first contribution | Small, well-scoped tasks |
| `help wanted` | `008672` | Extra input or contribution is welcome | Tasks where help is sought |
| `security` | `b60205` | Security-related, handled privately | Tracking only after private disclosure per [SECURITY.md](../SECURITY.md) |

## Conventions

- Prefer one `type` label and one `area` label; add `status` or `community` labels only when useful.
- Label names use lowercase with hyphens (`in-development`, `good first issue` is a GitHub convention).
- Do not use labels to make claims about features or progress that are not documented.
- See [CONTRIBUTING.md](../CONTRIBUTING.md) for how issues and pull requests are handled.
