# Documenting a Device for the Long Term

- **Category:** Digital Preservation
- **Published:** 2026-12-27
- **Last updated:** 2026-12-27
- **Author:** OpenFW contributors
- **Evidence level:** Verified (guidance derived from published OpenFW platform documentation)
- **Tags:** preservation, documentation, metadata, provenance

Devices outlive their vendors' web pages. A device record that will still be useful in twenty
years separates verified facts from unknowns and carries its sources with it. OpenFW device
profiles therefore record, per field:

- Manufacturer, model, and device category — always verifiable.
- Release year, hardware revision, processor/SoC, RAM, and storage — **only when verified**;
  otherwise explicitly "not documented yet", never a guess.
- Original operating system or firmware and bootloader information — only when known.
- Open firmware compatibility and research status — kept strictly separate: being documented
  does not mean custom firmware exists or is safe to install.
- Sources and references for every value, so future corrections have something to check
  against.

For preserved files themselves, the planned OpenFW Archive adds SHA-256 checksums computed
during review, version history, and license verification — provenance, not just storage.

Good device documentation is preservation work: it keeps hardware repairable and research
cumulative long after manuals disappear from manufacturer sites.

## Related

- **Device:** [Panasonic DMP-BDT310EG](https://open-fw.is-a.software/devices/panasonic-dmp-bdt310eg.html)
- **Project:** [PanaCore](https://open-fw.is-a.software/projects/panacore.html)
- **Repository sources:**
  [Platform and Archive concept](https://github.com/baummarder/open-fw/blob/main/docs/platform.md),
  [Device Database](https://open-fw.is-a.software/devices.html)
