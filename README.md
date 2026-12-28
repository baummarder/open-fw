# Open Firmware Collective (OpenFW)

Independent open-source development for custom firmware research,
operating-system projects, open software and technical tools.

---

The Open Firmware Collective (OpenFW) is an independent open-source development and research community. The
repository contains a static website, project documentation, and the current
OpenFW project directories.

Website: [open-fw.is-a.software](https://open-fw.is-a.software/)

## Repository structure

```text
.github/          Issue, pull request and workflow configuration
  ├── workflows/  Lightweight quality checks
assets/           Website scripts and graphics
docs/             Project-wide documentation and policies
projects/         PanaCore and HellFireOS documentation directories
scripts/          Lightweight repository validation checks
CHANGELOG.md      Curated, verified update record
CONTRIBUTING.md   Contribution workflow
CODE_OF_CONDUCT.md Community guidelines
SECURITY.md       Private vulnerability reporting
CNAME             GitHub Pages custom domain
LICENSE           GNU AGPL-3.0 (website repository)
index.html        Website entry point
style.css         Website stylesheet
projects.json     Central project metadata
```

## Documentation

- [Documentation index](docs/README.md)
- [Local development](docs/local-development.md) — requirements, local preview, editing and validation
- [Projects and status](docs/projects.md) — [PanaCore](projects/panacore/README.md) (In Development), [HellFireOS](projects/hellfireos/README.md) (Planned)
- [Licensing](docs/licensing.md) — AGPL-3.0, GPL-3.0, Apache-2.0 and intended use
- [Platform concept](docs/platform.md) — Community, OpenFW Archive, future uploads/moderation, and Discord (implemented vs. planned)
- [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)
- [Label documentation](.github/labels.md)

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.
Use the repository's issue and pull request templates and keep project status,
documentation and metadata synchronized.

## License

The website repository is licensed under the GNU Affero General Public License
v3 (AGPL-3.0); see [LICENSE](LICENSE). Individual project directories have their
own license files and statements; do not assume that every OpenFW project uses
the website repository's AGPL-3.0 license.
