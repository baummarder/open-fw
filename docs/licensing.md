# Licensing

OpenFW intends to use open-source licenses across its work. This document explains the licenses the project considers, how they differ, and the rules that govern their use.

The root [`LICENSE`](../LICENSE) file applies to **this website repository** and is **GNU Affero General Public License, version 3 (AGPL-3.0)**. It is kept intact and is not changed by the addition of project documentation.

> This document is a practical overview, not legal advice. For binding terms, consult the official license texts linked below.

## License comparison

| Aspect | GNU AGPL-3.0 | GNU GPL-3.0 | Apache License 2.0 |
| --- | --- | --- | --- |
| Type | Strong copyleft | Strong copyleft | Permissive |
| Source availability | Corresponding Source must be offered when conveying software; additionally, **§ 13** requires offering Corresponding Source to users interacting with a modified version remotely over a network | Corresponding Source must be offered when conveying software; no network-interaction clause | Source must be preserved with distributions, but derivative works may be proprietary |
| Derivative works | Must be licensed under AGPL-3.0 (with the § 13 network requirement) | Must be licensed under GPL-3.0 | May use different terms; must keep copyright, license, notice, and attribution requirements |
| Patent grant | Contributor patent license under § 11, with anti-discrimination conditions | Contributor patent license under § 11, with anti-discrimination conditions | Explicit patent grant plus patent-termination clause (Section 3) |
| Modification notices | Required (§ 5) | Required (§ 5) | Modified files must carry prominent notices |
| Trademark rights | Not granted explicitly | Not granted explicitly | Explicitly not granted (Section 6) |
| Typical fit | Network-accessible services, including web applications | Standalone programs and tools where copyleft is desired | Libraries, tooling, and components intended for broad reuse, including commercial use |

### Compatibility notes

- **AGPL-3.0 and GPL-3.0:** AGPL-3.0 § 13 permits combining an AGPL-3.0 covered work with a GPL-3.0 work into a single combined work; the AGPL-3.0 part keeps its terms (including § 13), and the GPL-3.0 part stays under GPL-3.0. They are not simply interchangeable as licenses for the same standalone program.
- **Apache-2.0 with GPL-3.0 / AGPL-3.0:** Apache-2.0 is compatible with GPL-3.0 and AGPL-3.0, provided the Apache-2.0 attribution, notice, and patent terms are respected. It is **not** compatible with GPL-2.0-only.
- **Combining code requires checking each dependency's license** before publishing a combined work.

Official texts: [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html), [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html), [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0).

## Intended use within OpenFW

| Area | Intended license approach | Current state |
| --- | --- | --- |
| Website repository (`index.html`, `style.css`, `assets/`, website docs) | **GNU AGPL-3.0** for the website source; this also covers the network-source expectation if a modified version is operated remotely | AGPL-3.0 in root [`LICENSE`](../LICENSE) |
| Custom firmware and OS projects | Apache-2.0 for OpenFW-owned project material where the relevant rights are available; preserve third-party licenses and notices | The copies in this website repository publish Apache-2.0 license files. Of the GitHub repositories, [HellFireOS](https://github.com/baummarder/HellFireOS) publishes an Apache-2.0 `LICENSE`; [PanaCore](https://github.com/baummarder/PanaCore) does not contain a license file yet, so the website lists its license as not specified until one is published there |
| Documentation | Kept alongside the repository or project it describes, under the license applicable to that repository | Covered by root `LICENSE` unless a project states otherwise |

## Rules

1. **Each project states its own license.** A project's `LICENSE` file and `README.md` state the terms that apply to that project. The website's AGPL-3.0 license does not automatically determine a separate project's license.
2. **Do not automatically relicense third-party code.** Third-party source, firmware, binary blobs, vendor SDKs, and documentation keep their original licenses and notices unless their rights holders grant a change. Attribute them clearly and keep their license texts.
3. **Verify compatibility before combining code.** If a project incorporates third-party components, check whether their licenses can be combined with the intended project license.
4. **Do not claim a license that is not present.** Apache-2.0 is the standard for OpenFW-owned project material when the relevant rights are available. A project may claim Apache-2.0 only when its project `LICENSE` file and README are present and third-party rights are preserved.
5. **Keep the existing website license intact.** Changes to the website remain under the root AGPL-3.0 unless an explicit, deliberate decision is documented.
