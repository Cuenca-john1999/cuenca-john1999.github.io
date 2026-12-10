# Market content and evidence

- `common-evidence.json`: stable technical skill IDs with source, shared field, evidence link and localized names/context/scope. Add or edit a technique here and regenerate all routes with `python3 tools/generate_localized_pages.py`.
- `*-sections.html`: market-specific profiles, equipment presentation and dossier links. Do not duplicate the skills rows; preserve the common catalogue marker.
- `recruitment.json`: public application-package document allowlist and local labels.
- `scientific-library.json`: educational notes, references, scope/limits and conceptual workflows. Drafts are not the author's original experiments or peer-reviewed papers.
- Public documents must pass the PDF privacy checker. Do not add private CVs, confidential SOPs, grades, placement hours or unsupported professional recognition claims.
- Present applied techniques together in the public skills overview, regardless of where acquired. Keep evidence categories and provenance in the detailed catalogue; group theoretical knowledge separately and retain legally relevant qualification limits. Avoid repeating training labels on every overview card.
- Work and publish from `main_working`, the active branch. `main` is retained as historical reference; do not merge into or update it without an explicit new instruction from the owner. Do not create additional development branches.

- Reviewed public CVs: the Spanish PDF collection is the definitive design reference (Liberation Sans, justified text, partial bold, right-aligned dates, rules and footers). All three reviewed PDF collections are curated assets; do not overwrite them with the dossier or CV-builder generators. The EN/DE JSON files are historical text snapshots, not the authoritative source for the curated PDFs. Keep reviewed links, content, six-page masters and two-page specialist CVs synchronized. Do not publish grades or placement hours.
