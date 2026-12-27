# Contributing to OpenFW

Thank you for your interest in OpenFW. Contributions of all kinds are welcome: bug reports, documentation improvements, research notes, design feedback, and code.

Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before participating and [SECURITY.md](SECURITY.md) before reporting security issues.

## Ways to contribute

- **Report a problem:** Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md) for website issues or documentation errors. Include enough context to reproduce the problem.
- **Suggest an improvement:** Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md) and explain the problem or need behind the idea.
- **Improve documentation:** Fix inaccuracies, clarify wording, and keep indexes and status descriptions synchronized.
- **Submit code:** Open a pull request against `main` using the [pull request template](.github/PULL_REQUEST_TEMPLATE.md).

Contributions are welcome beyond code: firmware and software development, operating systems, hardware research, reverse engineering, documentation, web development, testing, and community management. Beginners are welcome—clear bug reports, documentation fixes, and careful testing all count. See the [Contributing page](contributing.html) for the full map of areas and roles. Note that Archive uploads are not open yet and the planned Discord server has not launched; see [docs/platform.md](docs/platform.md) for what is implemented versus planned.

Before opening a new issue, search existing issues to avoid duplicates. Apply labels according to [.github/labels.md](.github/labels.md); maintainers can adjust them if needed.

## Working on the website

- The website uses plain HTML5 and CSS3 with no frameworks, build tools, or external runtime dependencies. Please keep it that way.
- Keep `index.html` semantic and accessible: headings in order, meaningful link text, alt text where appropriate, keyboard focus states, and working navigation.
- Keep `style.css` organized and commented; use the existing design tokens rather than adding unrelated styles.
- Use relative paths for local assets so the site works both locally and on GitHub Pages.
- Test changes locally (including narrow/mobile viewports) before opening a pull request.

## Working on documentation and projects

- Write all documentation in English.
- Do **not** invent contributors, milestones, achievements, technical findings, or project progress. Document only what has actually been done and verified.
- Keep project status consistent across `projects/<name>/docs/status.md`, `projects/<name>/README.md`, [docs/projects.md](docs/projects.md), and `index.html`.
- Follow the project layout in [projects/README.md](projects/README.md) when adding a new project.
- Do not relicense existing third-party code automatically. Respect original notices and licenses; see [docs/licensing.md](docs/licensing.md).

## Pull request guidelines

1. Keep changes focused on one concern where practical.
2. Describe what changed and why; link related issues if there are any.
3. Update relevant documentation and indexes when adding or changing a feature or project.
4. Confirm that no sensitive information or unintended files are included.
5. Be open to review feedback. Discuss disagreements respectfully.

By submitting a contribution, you agree that it may be distributed under the license applicable to the repository or project you are contributing to (root [AGPL-3.0](LICENSE) for the website repository, or the license stated by the respective project). If you are contributing third-party material, make sure you have the right to do so and state its license clearly.

## Maintainership

This project is maintained by the repository owner. GitHub Actions runs
lightweight quality checks for pushes and pull requests; maintainers still
review changes manually.
