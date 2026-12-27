# OpenFW Platform Concept

This document describes the planned structure of the OpenFW platform: the Community,
the OpenFW Archive, the Knowledge Base, and the future upload system. It distinguishes
clearly between what is implemented today and what is planned. Nothing described as
planned exists yet, and no planned feature should be presented as operational.

Website pages: [Community](https://open-fw.is-a.software/community.html) ·
[Archive](https://open-fw.is-a.software/archive.html) ·
[Knowledge Base](https://open-fw.is-a.software/knowledge-base.html) ·
[Contributing](https://open-fw.is-a.software/contributing.html) ·
[About](https://open-fw.is-a.software/about.html)

## Implementation status

| Area | Status | Notes |
| --- | --- | --- |
| Website pages (Community, Archive preview, Knowledge Base, Contributing, About) | Implemented | Static pages with honest availability labels; navigation integrated site-wide |
| Projects, Documentation hub, Updates, 404 | Implemented | Existing pages, unchanged in purpose |
| Community via GitHub (issues, pull requests) | Implemented | Current collaboration channel |
| Knowledge Base | Implemented (growing) | Category index with search/filtering and introductory Markdown articles (`knowledge/` + `knowledge.json`); empty categories marked "In Preparation" until published |
| Device Database | Implemented (initial) | Searchable catalog (`devices.html`, `devices.json`, profiles under `devices/`); starts with the Panasonic DMP-BDT310EG, specifications marked unverified where unknown |
| Discord community server | Planned | No server exists yet; no invite link is published |
| Archive file hosting, search, downloads | Planned ("Coming Soon") | `archive.html` is an illustrative layout only; it hosts no files |
| Archive uploads, accounts, moderation backend | Planned | No backend, no user accounts, no uploads in this phase |
| Discord bot | Not planned for now | A server, when created, starts without a bot |

## Community structure (planned)

OpenFW aims to bring together firmware developers, software developers, hardware
enthusiasts, reverse engineers, documentation contributors, and digital preservation
enthusiasts. The planned structure is:

- **GitHub (today):** issues, pull requests, documentation, and project work. This is
  the only official collaboration channel at present.
- **Discord (planned):** real-time conversation with topic channels (for example
  firmware research, hardware and repair, documentation, preservation, and website
  development), announcements, and community moderation. Channel names and roles will
  be published when the server is actually created—not before.
- **Guidelines:** the [Code of Conduct](../CODE_OF_CONDUCT.md) applies to all OpenFW
  spaces, including the future Discord server. Chat-specific moderation rules will be
  published before the server opens.
- **No automatic creation:** neither a Discord server nor a bot is created
  automatically by this website or repository. Any future invite link will be
  published on `community.html` and in this document together.

## OpenFW Archive concept

The Archive is intended to become a community-driven collection of preservation
material:

- Firmware and custom firmware
- Open-source software
- Drivers
- Operating systems
- Technical documentation
- Hardware manuals
- Research reports
- Historical software and preservation material

Each entry is planned to carry structured metadata:

- Title and description
- Category (from the list above)
- Version and release information, when known
- Hardware compatibility
- License, verified during review (see [licensing.md](licensing.md); third-party
  rights are never assumed)
- SHA-256 checksum, computed during review so users can verify file integrity
- Provenance/source notes and version history

The current `archive.html` page is a clearly labeled mockup: its search controls are
disabled, its example cards are marked "Illustrative example," and it offers no
downloads or uploads.

## Future upload and moderation architecture

Implementation will happen in a later phase. The planned workflow is:

1. **Submission:** a user submits a file together with title, description, version,
   hardware compatibility, and license information. Submissions are private until
   approved.
2. **Moderation queue:** submissions enter review. Nothing becomes public
   automatically, and submitters cannot publish directly.
3. **Security and integrity checks:** SHA-256 verification of the stored file,
   malware scanning, and file-type validation (allow-listed types, size limits,
   rejection of executables disguised by extension).
4. **License verification:** the stated license is checked against the file's origin
   and rights; unclear material is rejected or held. Third-party firmware and
   manuals are only archived where redistribution is permitted.
5. **Publication:** approved entries become public with their metadata and checksum.
6. **Ongoing stewardship:** version history for updates and corrections, plus abuse
   reporting (broken files, wrong licenses, malware reports) feeding back into
   moderation.

Design constraints for that later phase:

- No user accounts exist yet; any future account system must be designed for
  minimal personal data.
- No paid services are assumed.
- Secrets and API keys must never be committed to this repository.
- The static website stays usable without the backend; the Archive backend, when
  built, will be a separate service linked from `archive.html`.

## Knowledge Base concept

The Knowledge Base (`knowledge-base.html`) indexes verified OpenFW documentation by
topic: getting started, licensing and rights, development, projects and research,
preservation, and security/contributing. Entries link to published material in this
repository; planned topics are labeled "In Preparation" and gain links only when
their content is published. The search box filters the entries listed on the page
(client-side, no backend) and is hidden when JavaScript is unavailable.

## Guiding rule

Planned is not published. When a feature ships, update this table, the relevant
website page, and the documentation indexes in the same change.
