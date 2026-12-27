# Local Website Development

This guide explains how to preview and edit the OpenFW website locally. The website
uses plain HTML, CSS and JavaScript, so no frontend framework or build system is
required.

## Requirements

- Git
- Python 3
- A modern web browser
- A text editor

No Node.js package installation is required for the website itself. Node.js is
only needed when running the optional HTML validation command described below.

## Clone the repository

```bash
git clone https://github.com/baummarder/open-fw.git
cd open-fw
```

If the repository is already cloned, change to its root directory before
continuing.

## Repository structure

The main website files are:

```text
index.html          Homepage
docs.html           Documentation hub
knowledge-base.html Knowledge Base index
community.html      Community landing page
archive.html        Archive preview (Coming Soon, illustrative)
contributing.html   Contribution areas and roles
about.html          About OpenFW and principles
manifesto.html      OpenFW Manifesto
devices.html        Device Database catalog
devices/            Device profile pages
knowledge/          Knowledge Base article Markdown files
knowledge.json      Knowledge Base metadata
devices.json        Device Database metadata
updates.html        Changelog and GitHub activity
404.html            Custom not-found page
style.css           Shared styles
assets/             Website scripts and graphics
projects.json       Central project metadata
projects/           Project guide pages and project documentation
docs/               Project-wide documentation
.github/            Issue, pull request and workflow configuration
```

The website is static and is compatible with GitHub Pages.

## Run a local preview

From the repository root, start Python's built-in HTTP server:

```bash
python3 -m http.server 8000
```

On Windows, use `py -3 -m http.server 8000` if `python3` is not available.

Open [http://localhost:8000/](http://localhost:8000/) in a browser. The server
uses the repository root as its document root, so pages and relative assets
resolve in the same way as on GitHub Pages.

Stop the server with `Ctrl+C`.

## Previewing and editing

- Edit `index.html`, `docs.html`, `updates.html`, or the project pages for
  page structure and content.
- Edit `style.css` for shared design and responsive behavior.
- Edit files in `assets/` for JavaScript behavior.
- Keep relative URLs correct. For example, project pages use `../style.css`
  and `../assets/`.
- Test desktop, tablet and mobile widths. Use browser developer tools to
  inspect layout, keyboard focus and console errors.
- Test with JavaScript enabled and disabled where practical.

The browser may cache static files. Use a hard refresh if a change does not
appear immediately.

## Updating project metadata

`projects.json` is the central source for project metadata used by the homepage
and project guide pages. The static HTML remains a no-JavaScript fallback.

When changing project information, update:

1. `projects.json`
2. The matching homepage project card in `index.html`
3. The matching project guide page in `projects/`
4. The project README and status document
5. The project index in `docs/projects.md`

Keep names, descriptions, status labels, targets, documentation availability,
and licenses synchronized. Do not add project claims until the repository
contains evidence for them.

## Adding a new project

1. Create `projects/<project-name>/` using the layout in
   [projects/README.md](../projects/README.md).
2. Add a factual `README.md`, `docs/README.md`, and `docs/status.md`.
3. Add a project `LICENSE` only when the project license and relevant rights
   have been verified.
4. Add verified metadata to `projects.json`.
5. Add a matching card to `index.html`.
6. Add a matching guide page in `projects/`.
7. Add the project to `docs/projects.md` and the relevant documentation links.

Do not add features, milestones, releases, screenshots, or technical findings
until they exist in the repository and can be verified.

## Validation checks

Run these checks from the repository root:

```bash
python3 scripts/check-site.py
node --check assets/projects.js
node --check assets/explorer.js
node --check assets/docs.js
node --check assets/knowledge.js
node --check assets/devices.js
node --check assets/github.js
python3 -m json.tool projects.json >/dev/null
git diff --check
```

For full HTML validation, install or use `html-validate` through `npx`:

```bash
npx --yes html-validate@10.10.0 index.html docs.html knowledge-base.html community.html archive.html contributing.html manifesto.html about.html updates.html 404.html projects/*.html
```

The repository's GitHub Actions quality workflow runs the same lightweight
checks on pushes and pull requests.

## Further documentation

- [Documentation index](README.md)
- [Project index and status vocabulary](projects.md)
- [Licensing](licensing.md)
- [Contributing](../CONTRIBUTING.md)
