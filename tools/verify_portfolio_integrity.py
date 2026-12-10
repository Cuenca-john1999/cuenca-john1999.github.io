#!/usr/bin/env python3
"""Static integrity checks for the public portfolio and Workbench.

Dependency-free by design so it can run locally or in GitHub Actions.
It checks structural/i18n integrity and a small set of high-risk content guards.
"""

from __future__ import annotations

import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
LANGUAGES = ("en", "de", "es")
HTML_PAGES = ("index.html", "workbench/index.html", "privacy.html", "404.html", "es/index.html", "de/index.html", "es/workbench/index.html", "de/workbench/index.html")


def fail(message: str) -> None:
    raise SystemExit(f"[portfolio-integrity] {message}")


def flatten_keys(value: object, prefix: str = "") -> set[str]:
    keys: set[str] = set()
    if isinstance(value, dict):
        for key, child in value.items():
            path = f"{prefix}.{key}" if prefix else key
            if isinstance(child, dict):
                keys.update(flatten_keys(child, path))
            else:
                keys.add(path)
    return keys


def load_translations() -> dict[str, dict]:
    translations: dict[str, dict] = {}
    for language in LANGUAGES:
        path = ROOT / "data" / "translations" / f"{language}.json"
        translations[language] = json.loads(path.read_text(encoding="utf-8"))
    return translations


def check_translation_parity(translations: dict[str, dict]) -> None:
    flattened = {language: flatten_keys(data) for language, data in translations.items()}
    reference = flattened["en"]
    for language in ("de", "es"):
        missing = sorted(reference - flattened[language])
        extra = sorted(flattened[language] - reference)
        if missing or extra:
            fail(
                f"translation key mismatch for {language}: "
                f"missing={missing[:20]} extra={extra[:20]}"
            )


def check_index_i18n_keys(translations: dict[str, dict]) -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    patterns = (
        r'data-i18n="([^"]+)"',
        r'data-i18n-html="([^"]+)"',
        r'data-i18n-aria-label="([^"]+)"',
        r'data-i18n-title="([^"]+)"',
        r'data-i18n-alt="([^"]+)"',
        r'data-document-heading-key="([^"]+)"',
        r'data-document-label-key="([^"]+)"',
    )
    referenced: set[str] = set()
    for pattern in patterns:
        referenced.update(re.findall(pattern, html))

    for language, dictionary in translations.items():
        available = flatten_keys(dictionary)
        missing = sorted(referenced - available)
        if missing:
            fail(f"index.html references missing {language} i18n keys: {missing[:30]}")


def check_duplicate_ids(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    ids = re.findall(r'\bid="([^"]+)"', text)
    seen: set[str] = set()
    duplicates: set[str] = set()
    for value in ids:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    if duplicates:
        fail(f"{path.relative_to(ROOT)} contains duplicate ids: {sorted(duplicates)}")


def check_required_content() -> None:
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    workbench = (ROOT / "workbench" / "index.html").read_text(encoding="utf-8")
    workbench_js = (ROOT / "workbench" / "js" / "workbench.js").read_text(encoding="utf-8")
    workbench_data = (ROOT / "workbench" / "js" / "workbench-data.js").read_text(encoding="utf-8")
    workbench_source = f"{workbench_js}\n{workbench_data}"
    language_js = (ROOT / "assets" / "js" / "language.js").read_text(encoding="utf-8")

    translations = load_translations()

    expected_orcid = "https://orcid.org/0009-0000-3098-8396"
    for page_path in ("index.html", "de/index.html", "es/index.html"):
        source = (ROOT / page_path).read_text(encoding="utf-8")
        if f'href="{expected_orcid}"' not in source:
            fail(f"ORCID visible link missing from {page_path}")
        structured_match = re.search(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', source, re.DOTALL)
        if not structured_match:
            fail(f"Profile JSON-LD missing from {page_path}")
        structured_data = json.loads(structured_match.group(1))
        same_as = structured_data.get("mainEntity", {}).get("sameAs", [])
        if expected_orcid not in same_as:
            fail(f"ORCID structured-data identity missing from {page_path}")

    for required in ("LLC — Laboratory Language Companion", "AETEL 2025", "Bacteriophage Therapy"):
        if required not in index:
            fail(f"Selected Work marker missing from index.html: {required}")

    expected_llc_title = "LLC — Laboratory Language Companion"
    for language, dictionary in translations.items():
        actual_title = dictionary.get("projectCards", {}).get("deutschos", {}).get("title")
        if actual_title != expected_llc_title:
            fail(f"LLC current project title mismatch for {language}: {actual_title!r}")

    history_markers = {
        "en": "It originated as DeutschOS",
        "de": "Es entstand aus DeutschOS",
        "es": "Nació como DeutschOS",
    }
    for language, marker in history_markers.items():
        source = (ROOT / "data" / "translations" / f"{language}.json").read_text(encoding="utf-8")
        if marker not in source:
            fail(f"DeutschOS historical-origin marker missing for {language}: {marker}")

    if "https://github.com/Cuenca-john1999/laboratory-language-companion" not in workbench_data:
        fail("LLC public repository link is missing from Workbench data")

    legacy_current_markers = (
        '<h3 data-i18n="projectCards.deutschos.title">DeutschOS</h3>',
        '<h3>DeutschOS</h3>',
        "title: 'DeutschOS'",
    )
    for marker in legacy_current_markers:
        if marker in index or marker in workbench or marker in workbench_data:
            fail(f"legacy DeutschOS current-identity marker remains: {marker}")

    for entry_id in (
        "entry-deutschos",
        "entry-chitosan",
        "entry-phage",
        "entry-portfolio",
        "entry-laprincesa",
        "entry-celignis",
    ):
        if f'id="{entry_id}"' not in workbench:
            fail(f"Workbench deep link missing: #{entry_id}")

    if "No experimental validation" not in index:
        fail("AETEL validation limitation is missing from index.html")
    if "co-authored academic literature review" not in workbench:
        fail("Bacteriophage co-authorship/literature-review scope is missing from Workbench")

    forbidden = (
        "administration of drugs/substances by injection",
        "administración de fármacos/sustancias mediante inyección",
        "Verabreichung von Arzneimitteln/Substanzen per Injektion",
    )
    translation_texts = [
        (ROOT / "data" / "translations" / f"{language}.json").read_text(encoding="utf-8")
        for language in LANGUAGES
    ]
    published_text = "\n".join([index, workbench, workbench_source, *translation_texts])
    for phrase in forbidden:
        if phrase in published_text:
            fail(f"animal-experience overclaim wording found: {phrase}")

    required_animal_scope = (
        "animal handling, injections, anaesthesia",
        "procedures involving euthanasia during the course",
    )
    for phrase in required_animal_scope:
        if phrase not in published_text:
            fail(f"audited animal-experience scope marker missing: {phrase}")

    if "const DEFAULT_LANGUAGE = 'en';" not in language_js:
        fail("main portfolio fallback language is not English")
    if "URL_LANGUAGE_PARAM = 'lang'" not in language_js:
        fail("main portfolio shareable language routing is missing")
    if "URL_LANGUAGE_PARAM = 'lang'" not in workbench_source:
        fail("Workbench shareable language routing is missing")
    if "currentLanguae" in workbench_source:
        fail("Workbench contains the misspelled currentLanguage identifier that breaks multi-page resource rendering")

    final_project_paths = {
        "en": "assets/documents/bacteriophage-therapy-final-project_EN.pdf",
        "de": "assets/documents/bacteriophage-therapy-final-project_DE.pdf",
        "es": "assets/documents/bacteriophage-therapy-final-project_ES.pdf",
    }
    for language, relative_path in final_project_paths.items():
        if not (ROOT / relative_path).is_file():
            fail(f"language-specific bacteriophage PDF is missing for {language}: {relative_path}")
        if relative_path not in language_js:
            fail(f"main language routing is missing the {language} bacteriophage PDF: {relative_path}")

    if index.count('data-final-project-link') != 2:
        fail("main portfolio must expose exactly two language-aware final-project links")

    workbench_language_resources = (
        "../assets/documents/bacteriophage-therapy-final-project_EN.pdf",
        "../assets/documents/bacteriophage-therapy-final-project_DE.pdf",
        "../assets/documents/bacteriophage-therapy-final-project_ES.pdf",
    )
    for resource_path in workbench_language_resources:
        if resource_path not in workbench_source:
            fail(f"Workbench language-specific bacteriophage resource is missing: {resource_path}")

    old_generic_link = "bacteriophage-therapy-final-project.pdf"
    if f'href="assets/documents/{old_generic_link}"' in index:
        fail("main portfolio still links the generic bacteriophage PDF instead of a language-specific version")
    if f"../assets/documents/{old_generic_link}" in workbench_source:
        fail("Workbench still links the generic bacteriophage PDF instead of language-specific versions")

    defense_paths = {
        "en": "assets/documents/bacteriophage-therapy-defense_EN.pdf",
        "de": "assets/documents/bacteriophage-therapy-defense_DE.pdf",
        "es": "assets/documents/bacteriophage-therapy-defense_ES.pdf",
    }
    for language, relative_path in defense_paths.items():
        if not (ROOT / relative_path).is_file():
            fail(f"language-specific bacteriophage defense PDF is missing for {language}: {relative_path}")
        if relative_path not in language_js:
            fail(f"main language routing is missing the {language} bacteriophage defense PDF: {relative_path}")

    if index.count('data-defense-link') != 2:
        fail("main portfolio must expose exactly two language-aware defense links")

    workbench_defense_resources = (
        "../assets/documents/bacteriophage-therapy-defense_EN.pdf",
        "../assets/documents/bacteriophage-therapy-defense_DE.pdf",
        "../assets/documents/bacteriophage-therapy-defense_ES.pdf",
    )
    for resource_path in workbench_defense_resources:
        if resource_path not in workbench_source:
            fail(f"Workbench language-specific bacteriophage defense resource is missing: {resource_path}")

    old_generic_defense = "bacteriophage-therapy-defense.pdf"
    if f'href="assets/documents/{old_generic_defense}"' in index:
        fail("main portfolio still links the generic defense PDF instead of a language-specific version")
    if f"../assets/documents/{old_generic_defense}" in workbench_source:
        fail("Workbench still links the generic defense PDF instead of language-specific versions")

    defense_notice_markers = (
        "Defense presentation · Unofficial English translation · 17 slides · Original: Spanish",
        "Verteidigungspräsentation · Inoffizielle deutsche Übersetzung · 17 Folien · Original: Spanisch",
        "Presentación de defensa original · Español · 17 diapositivas",
    )
    for phrase in defense_notice_markers:
        if phrase not in published_text:
            fail(f"bacteriophage defense-language notice is missing: {phrase}")

    language_notice_markers = (
        "The original academic work is the Spanish version.",
        "Das akademische Original ist die spanische Fassung.",
        "la versión enlazada en español es el trabajo académico original.",
    )
    for phrase in language_notice_markers:
        if phrase not in published_text:
            fail(f"bacteriophage document-language notice is missing: {phrase}")

    education_markers = (
        'data-education-evidence="operations"',
        'Official Spanish qualification: Técnico en Operaciones de Laboratorio',
        'Diploma for excellent academic performance in the second year',
        'laboratory support and technical English',
        'Applied training evidence',
        'data-education-evidence="credentials"',
        'ICH Good Clinical Practice (GCP) E6(R3)',
        'Animal Experimentation course · Functions A+B+C',
        'Healthcare Centre Management',
        'Basic Level Occupational Risk Prevention',
    )
    for marker in education_markers:
        if marker not in index:
            fail(f"education evolution marker missing from index.html: {marker}")
    if index.count('class="credential-card"') != 5:
        fail("education credentials must remain split into exactly five visible credential cards")

    workbench_milestone_markers = (
        'groups.milestonesItem3',
        'groups.milestonesItem4',
        'groups.milestonesItem5',
        '#entry-laprincesa',
        '#entry-celignis',
        'Documentary basis & privacy',
        'Documentary basis & confidentiality',
    )
    for marker in workbench_milestone_markers:
        if marker not in workbench + workbench_source:
            fail(f"Workbench evidence/milestone marker missing: {marker}")



class LinkCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, str]] = []
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.add(values["id"])
        for attr in ("href", "src"):
            value = values.get(attr)
            if value:
                self.refs.append((attr, value))


def resolve_local_reference(page: Path, value: str) -> Path | None:
    if value.startswith(("http://", "https://", "mailto:", "tel:", "data:", "javascript:")):
        return None
    parsed = urlsplit(value)
    if not parsed.path:
        return None
    target = (page.parent / parsed.path).resolve()
    try:
        target.relative_to(ROOT.resolve())
    except ValueError:
        fail(f"local reference escapes repository root: {page.relative_to(ROOT)} -> {value}")
    if parsed.path.endswith("/"):
        target = target / "index.html"
    return target


def check_local_links_and_fragments() -> None:
    for relative in HTML_PAGES:
        page = ROOT / relative
        parser = LinkCollector()
        parser.feed(page.read_text(encoding="utf-8"))
        for attr, value in parser.refs:
            parsed = urlsplit(value)
            target = resolve_local_reference(page, value)
            if target is not None and not target.exists():
                fail(f"missing local {attr} target: {relative} -> {value}")
            if parsed.fragment and not parsed.path and parsed.fragment not in parser.ids:
                fail(f"missing local fragment target: {relative} -> #{parsed.fragment}")
            if parsed.fragment and parsed.path and target is not None and target.suffix.lower() == ".html":
                target_parser = LinkCollector()
                target_parser.feed(target.read_text(encoding="utf-8"))
                if parsed.fragment not in target_parser.ids:
                    fail(f"missing cross-page fragment target: {relative} -> {value}")


def check_auxiliary_i18n_keys(translations: dict[str, dict]) -> None:
    for relative in ("privacy.html", "404.html"):
        html = (ROOT / relative).read_text(encoding="utf-8")
        referenced = set(re.findall(r'data-i18n(?:-aria-label)?="([^"]+)"', html))
        for language, dictionary in translations.items():
            missing = sorted(referenced - flatten_keys(dictionary))
            if missing:
                fail(f"{relative} references missing {language} i18n keys: {missing}")


def check_structured_data_and_privacy(translations: dict[str, dict]) -> None:
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    blocks = re.findall(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', index, flags=re.S)
    if len(blocks) != 1:
        fail(f"expected exactly one JSON-LD block in index.html, found {len(blocks)}")
    data = json.loads(blocks[0])
    if data.get("@type") != "ProfilePage":
        fail("index.html JSON-LD is not a ProfilePage")
    person = data.get("mainEntity", {})
    if person.get("@type") != "Person" or person.get("name") != "Jhon M. Cuenca":
        fail("ProfilePage mainEntity does not identify Jhon M. Cuenca as Person")

    privacy = (ROOT / "privacy.html").read_text(encoding="utf-8")
    for marker in (
        "Web3Forms",
        "https://web3forms.com/privacy",
        "https://web3forms.com/dpa",
        "privacyPage.rightsBody",
        "privacyPage.localAnalysisBody",
    ):
        if marker not in privacy:
            fail(f"privacy information marker missing: {marker}")

    required_privacy_keys = (
        "controllerBody",
        "dataBody",
        "purposeBody",
        "providerBody",
        "retentionBody",
        "rightsBody",
        "trackingBody",
        "localAnalysisTitle",
        "localAnalysisBody",
        "updated",
    )
    privacy_texts = [privacy]
    for language in LANGUAGES:
        privacy_page = translations[language].get("privacyPage")
        if not isinstance(privacy_page, dict):
            fail(f"privacyPage translation block missing for {language}")
        missing = [key for key in required_privacy_keys if not privacy_page.get(key)]
        if missing:
            fail(f"privacyPage translation content missing for {language}: {missing}")
        privacy_texts.extend(str(privacy_page[key]) for key in required_privacy_keys)

    combined_privacy_text = "\n".join(privacy_texts)
    stale_provider_markers = (
        "United States (US-East)",
        "Vereinigten Staaten (US-East)",
        "Estados Unidos (US-East)",
    )
    for marker in stale_provider_markers:
        if marker in combined_privacy_text:
            fail(f"stale Web3Forms provider wording found in privacy information: {marker}")

    if "https://cuenca-john1999.github.io/privacy.html" not in (ROOT / "sitemap.xml").read_text(encoding="utf-8"):
        fail("privacy.html is missing from sitemap.xml")



def check_search_discovery() -> None:
    """Guard the crawl/indexing surface used by Search Console and search engines."""
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "User-agent: *" not in robots or "Allow: /" not in robots:
        fail("robots.txt does not allow public crawling")
    sitemap_url = "https://cuenca-john1999.github.io/sitemap.xml"
    if f"Sitemap: {sitemap_url}" not in robots:
        fail("robots.txt does not advertise the canonical sitemap URL")

    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    required_urls = (
        "https://cuenca-john1999.github.io/",
        "https://cuenca-john1999.github.io/workbench/",
        "https://cuenca-john1999.github.io/privacy.html",
    )
    for url in required_urls:
        if f"<loc>{url}</loc>" not in sitemap:
            fail(f"canonical URL missing from sitemap.xml: {url}")
    if "404.html" in sitemap:
        fail("404.html must not be included in sitemap.xml")

    canonicals = {
        "index.html": "https://cuenca-john1999.github.io/",
        "workbench/index.html": "https://cuenca-john1999.github.io/workbench/",
        "privacy.html": "https://cuenca-john1999.github.io/privacy.html",
    }
    for relative, expected in canonicals.items():
        html = (ROOT / relative).read_text(encoding="utf-8")
        if f'<link rel="canonical" href="{expected}">' not in html:
            fail(f"canonical URL mismatch in {relative}: expected {expected}")
        robots_match = re.search(r'<meta name="robots" content="([^"]+)">', html)
        if not robots_match or "index" not in robots_match.group(1) or "follow" not in robots_match.group(1):
            fail(f"index/follow robots directive missing from {relative}")

    not_found = (ROOT / "404.html").read_text(encoding="utf-8")
    if 'content="noindex,follow"' not in not_found:
        fail("404.html must remain noindex,follow")


def check_localized_static_fallbacks() -> None:
    expectations = {
        "de/index.html": (
            "Klinische, biomedizinische<br>und analytische Laborarbeit",
            "Klinische und chemische Ausbildung mit Praxis in Forschung und Analytik.",
            "reviewed/de/Jhon-M-Cuenca_CV_Labor-Allgemein_DE.pdf",
            "bacteriophage-therapy-final-project_DE.pdf",
            "Profil im klinisch-biomedizinischen Labor mit praktischer Erfahrung",
            'data-current-market="de"',
        ),
        "es/index.html": (
            "Laboratorio clínico, biomédico<br>y analítico",
            "Formación clínica y química, con práctica en investigación y análisis.",
            "reviewed/es/Jhon-M-Cuenca_CV_Perfil-General_ES.pdf",
            "bacteriophage-therapy-final-project_ES.pdf",
            "Perfil de laboratorio clínico y biomédico con experiencia práctica",
            'data-current-market="es"',
        ),
        "de/workbench/index.html": (
            "Ein lebendiger Raum zum<br><span>Entwickeln, Prüfen und Lernen.</span>",
            "Projekte",
            'data-language-set="de" aria-pressed="true"',
        ),
        "es/workbench/index.html": (
            "Un espacio vivo para<br><span>construir, probar y aprender.</span>",
            "Proyectos",
            'data-language-set="es" aria-pressed="true"',
        ),
    }
    forbidden_fallbacks = {
        "de/index.html": ("Clinical, biomedical<br>&amp; analytical laboratory profile", "independent laboratory responsibility"),
        "es/index.html": ("Clinical, biomedical<br>&amp; analytical laboratory profile", "independent laboratory responsibility"),
        "de/workbench/index.html": ("A living space for<br><span>building, testing and learning.</span>",),
        "es/workbench/index.html": ("A living space for<br><span>building, testing and learning.</span>",),
    }
    for relative, markers in expectations.items():
        content = (ROOT / relative).read_text(encoding="utf-8")
        for marker in markers:
            if marker not in content:
                fail(f"localized static fallback marker missing in {relative}: {marker}")
        for marker in forbidden_fallbacks[relative]:
            if marker in content:
                fail(f"English fallback leaked into localized static page {relative}: {marker}")

    translations = load_translations()
    for language, data in translations.items():
        if "responsibilityHighlights" in data.get("accessibility", {}):
            fail(f"obsolete Responsibility accessibility key remains for {language}")
        if "responsibility" in data.get("sections", {}):
            fail(f"obsolete Responsibility section remains for {language}")
        if "responsibilityCards" in data:
            fail(f"obsolete Responsibility cards remain for {language}")


def check_public_privacy_guards() -> None:
    # Inspect the complete public content surface, including generated pages,
    # translations, search/semantic evidence, and Workbench data.
    paths = set(ROOT.glob("*.html"))
    for directory in ("es", "en", "de", "technical", "documents", "cv-builder", "workbench"):
        paths.update((ROOT / directory).rglob("*.html"))
    for extension in ("*.json", "*.html"):
        paths.update((ROOT / "data").rglob(extension))
    paths.add(ROOT / "workbench/js/workbench-data.js")
    rules = {
        "private filesystem or key marker": re.compile(r"/Volumes/|/Users/|djxmaicolx|\.continue/|BEGIN (?:OPENSSH |RSA )?PRIVATE KEY"),
        "identity-document pattern": re.compile(r"\b(?:\d{8}[A-Z]|[XYZ]\d{7}[A-Z])\b", re.I),
        "excluded academic grade": re.compile(r"\b(?:nota final|final grade|abschlussnote|endnote des bildungsgangs)\b|\b(?:9[.,]25|8[.,]69)\s*/\s*10\b", re.I),
        "excluded placement hours": re.compile(r"\b(?:placement hours|horas de prácticas|praktikumsstunden)\b|\b(?:370|380)\s*(?:h\b|hours\b|horas\b|std\b|stunden\b)", re.I),
    }
    for path in sorted(paths):
        text = path.read_text(encoding="utf-8")
        for category, pattern in rules.items():
            # Report category and path only, never the matched personal value.
            if pattern.search(text):
                fail(f"{category} in public content: {path.relative_to(ROOT)}")


def check_cache_busting() -> None:
    """Require every local CSS/JS reference in public HTML to use its content hash.

    The first 12 hexadecimal characters of SHA-256 are used as the ``?v=`` token.
    Any CSS/JS content change therefore makes CI fail until the HTML reference is
    refreshed, preventing stale browser caches after publication.
    """
    asset_pattern = re.compile(
        r'(?:href|src)="([^"?#]+\.(?:css|m?js))(?:\?v=([^"#]+))?"'
    )
    checked = 0

    for relative in HTML_PAGES + ("cv-builder/index.html",) + tuple(f"{p}{kind}/index.html" for p in ("", "es/", "de/") for kind in ("technical", "documents")):
        page = ROOT / relative
        html = page.read_text(encoding="utf-8")
        for asset_url, version in asset_pattern.findall(html):
            parsed = urlsplit(asset_url)
            if parsed.scheme or asset_url.startswith(("//", "/")):
                continue

            target = (page.parent / parsed.path).resolve()
            try:
                target.relative_to(ROOT.resolve())
            except ValueError:
                fail(f"cache-busted asset escapes repository root: {relative} -> {asset_url}")

            if not target.is_file():
                fail(f"cache-busted local asset is missing: {relative} -> {asset_url}")

            expected = hashlib.sha256(target.read_bytes()).hexdigest()[:12]
            if version != expected:
                fail(
                    f"stale or missing cache version: {relative} -> {asset_url} "
                    f"has v={version or '<missing>'}, expected v={expected}"
                )
            checked += 1

    if checked == 0:
        fail("no local CSS/JS cache-busting references were checked")

def check_spain_market() -> None:
    page = (ROOT / "es" / "index.html").read_text(encoding="utf-8")
    dictionary = load_translations()["es"]
    for marker in ("Selector de país", "Madrid, España", "Movilidad en toda España", "FP de Grado Superior · Sanidad", "FP de Grado Medio · Química", "Diploma de formación en experimentación animal: funciones A"):
        if marker not in page:
            fail(f"Spain market marker missing: {marker}")
    for marker in ("Anerkennung", "Bonn–Colonia", "9,25/10", "8,69/10", 'class="academic-result-list"'):
        if marker in page:
            fail(f"Spain market contains obsolete or excluded content: {marker}")
    for section in ("areas-profesionales", "catalogo-tecnico", "instrumentacion", "dosieres"):
        if f'id="{section}"' not in page:
            fail(f"Spain section missing: {section}")
    if page.count("data-market-skill data-area=") != len(json.loads((ROOT / "data/market/common-evidence.json").read_text(encoding="utf-8"))["skills"]):
        fail("Spain skills catalogue is incomplete")
    for name in ("perfil-clinico", "perfil-investigacion", "perfil-analitico", "catalogo-competencias"):
        if not (ROOT / "assets" / "documents" / "es" / f"{name}.pdf").is_file():
            fail(f"Spain dossier missing: {name}")
    check_duplicate_ids(ROOT / "es" / "index.html")
    if dictionary["snapshot"]["location"]["value"] != "Madrid, España":
        fail("Spain market runtime location differs from static content")
    for relative in ("index.html", "de/index.html", "es/index.html"):
        if "data-market-selector" not in (ROOT / relative).read_text(encoding="utf-8"):
            fail(f"missing market selector: {relative}")


def check_germany_market() -> None:
    page = (ROOT / "de" / "index.html").read_text(encoding="utf-8")
    for marker in ("Länderauswahl", "Raum Bonn/Köln", "BTA-/CTA", "eine deutsche Anerkennung als MTL ist hier nicht nachgewiesen", "MT-Berufe-Gesetz"):
        if marker not in page:
            fail(f"Germany market marker missing: {marker}")
    for marker in ("9,25/10", "8,69/10", 'class="academic-result-list"'):
        if marker in page:
            fail(f"Germany market contains excluded academic detail: {marker}")
    for section in ("berufsfelder", "anerkennung", "fachkatalog", "geraete", "dossiers"):
        if f'id="{section}"' not in page:
            fail(f"Germany market section missing: {section}")
    if page.count("data-market-skill data-area=") != len(json.loads((ROOT / "data/market/common-evidence.json").read_text(encoding="utf-8"))["skills"]):
        fail("Germany skills catalogue count mismatch")
    for name in ("profil-forschung", "profil-analytik", "profil-klinik", "kompetenzkatalog"):
        if not (ROOT / "assets" / "documents" / "de" / f"{name}.pdf").is_file():
            fail(f"Germany dossier missing: {name}")
    check_duplicate_ids(ROOT / "de" / "index.html")
    for relative, current in (("index.html", "en"), ("de/index.html", "de"), ("es/index.html", "es")):
        source = (ROOT / relative).read_text(encoding="utf-8")
        if f'data-current-market="{current}"' not in source or '<ul class="market-menu"' not in source:
            fail(f"market dropdown missing in {relative}")
        if source.count('class="market-flag"') != 4:
            fail(f"market flag/icon count mismatch in {relative}")


def check_shared_evidence() -> None:
    data = json.loads((ROOT / "data/market/common-evidence.json").read_text(encoding="utf-8"))
    keys = {item["id"] for item in data["skills"]}
    if not keys or len(data["skills"]) != len(keys) or any(item.get("topic") not in data["topics"] for item in data["skills"]):
        fail("shared evidence IDs are not unique and complete")
    for lang, path in (("en","index.html"),("es","es/index.html"),("de","de/index.html")):
        source = (ROOT / path).read_text(encoding="utf-8")
        if 'id="recruitment-hub"' not in source or source.count("data-application-package") != 0 or source.count("data-public-cv=") != 10:
            fail(f"recruitment hub missing in {lang}")
        found = re.findall(r'data-skill-key="([^"]+)"', source)
        if set(found) != keys or len(found) != len(keys):
            fail(f"catalogue differs from shared evidence for {lang}")
        explorer = (ROOT / Path(path).parent / "technical/index.html").read_text(encoding="utf-8")
        for name, markup in ((path, source), (f"{lang}/technical/", explorer)):
            entries = re.findall(r'data-skill-key="([^"]+)"', markup)
            if len(entries) != len(keys) or set(entries) != keys:
                fail(f"catalogue differs from shared evidence in {name}")
            counts = re.findall(r'<p[^>]*\bdata-market-count\b[^>]*>\s*(\d+)\b', markup)
            if counts != [str(len(keys))]:
                fail(f"static catalogue counter differs from shared evidence in {name}: {counts}")

def check_scientific_library() -> None:
    data = json.loads((ROOT / "data/market/scientific-library.json").read_text(encoding="utf-8"))
    for lang, profile, wb in (("en","index.html","workbench/index.html"),("es","es/index.html","es/workbench/index.html"),("de","de/index.html","de/workbench/index.html")):
        page = (ROOT / profile).read_text(encoding="utf-8")
        library = (ROOT / wb).read_text(encoding="utf-8")
        sections = re.findall(r'<section class="sequence-section market-section"[^>]*>', page)
        if not sections or any("data-sequence-section" not in section for section in sections):
            fail(f"untracked market sections in {lang}")
        if 'id="scientific-library" data-reveal' in library:
            fail(f"library must reveal individual blocks, not the entire long section in {lang}")
        if 'id="scientific-library" ' not in library:
            fail(f"missing scientific library in {lang}")
        for note in data["notes"]:
            if f'id="note-{note["id"]}"' not in library:
                fail(f"missing scientific note in {lang}: {note['id']}")
        for marker in ("9.25/10","8.69/10","9,25/10","8,69/10","10/10"):
            if marker in page or marker in library:
                fail(f"excluded grades in {lang}")
        check_duplicate_ids(ROOT / wb)

def main() -> None:
    translations = load_translations()
    check_translation_parity(translations)
    check_index_i18n_keys(translations)
    check_auxiliary_i18n_keys(translations)
    check_duplicate_ids(ROOT / "index.html")
    check_duplicate_ids(ROOT / "workbench" / "index.html")
    check_duplicate_ids(ROOT / "privacy.html")
    check_duplicate_ids(ROOT / "404.html")
    check_local_links_and_fragments()
    check_structured_data_and_privacy(translations)
    check_search_discovery()
    check_localized_static_fallbacks()
    check_public_privacy_guards()
    check_cache_busting()
    check_required_content()
    check_spain_market()
    check_germany_market()
    check_shared_evidence()
    check_scientific_library()
    print("Portfolio integrity checks passed.")


if __name__ == "__main__":
    main()
