# Getting Started with Custom Firmware Research

- **Category:** Custom Firmware
- **Published:** 2026-12-27
- **Last updated:** 2026-12-27
- **Author:** OpenFW contributors
- **Evidence level:** Verified (guidance derived from published OpenFW project documentation)
- **Tags:** custom firmware, research, safety, getting started

Custom firmware research starts with documentation, not with flashing anything. This
introductory article collects the working method OpenFW projects use before any technical
claim is made:

1. **Verify the target.** Confirm the exact device, model, and hardware revision from
   manufacturer documentation or the device itself. Research on the wrong revision wastes
   everyone's time and can mislead later work.
2. **Preserve the original.** Before experimenting, make sure the stock firmware and a
   recovery path are preserved. The PanaCore project states this principle directly: always
   preserve original firmware and recovery options, and experiment at your own risk.
3. **Record what is known, unknown, and assumed.** Use evidence levels for every statement
   (see [Evidence Levels in OpenFW Research](evidence-levels.md)).
4. **Respect licenses and rights.** Third-party firmware, SDKs, and documentation keep their
   original licenses. Check them before redistributing anything.
5. **Publish only verified results.** A negative or inconclusive result, honestly documented,
   is more valuable than an unverified claim.

No article in the Knowledge Base claims that a jailbreak or finished custom firmware exists
for a device unless the linked project material proves it. For the current OpenFW target,
see the device profile below.

## Related

- **Device:** [Panasonic DMP-BDT310EG](https://open-fw.is-a.software/devices/panasonic-dmp-bdt310eg.html)
- **Project:** [PanaCore](https://open-fw.is-a.software/projects/panacore.html)
- **Repository sources:**
  [PanaCore README](https://github.com/baummarder/PanaCore/blob/main/README.md),
  [PanaCore repository](https://github.com/baummarder/PanaCore)
