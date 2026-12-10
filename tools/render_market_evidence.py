"""Render localized technical catalogue entries from one reviewed evidence file."""
import html
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/market/common-evidence.json").read_text(encoding="utf-8"))
LIB = json.loads((ROOT / "data/market/scientific-library.json").read_text(encoding="utf-8"))
CV_UI = json.loads((ROOT / "data/market/cv-builder-ui.json").read_text(encoding="utf-8"))

def display_level(language, level):
    """Presentation only: the evidence level and filter value remain unchanged."""
    return CV_UI[language].get("evidenceLabels", {}).get(level, {"Curso con prácticas supervisadas":"Formación práctica complementaria","Course with supervised practice":"Additional practical training","Kurs mit beaufsichtigter Praxis":"Ergänzende praktische Ausbildung"}.get(level, level))
def render_rows(language):
    output = []
    for item in sorted(DATA["skills"], key=lambda x: x["locales"][language]["order"]):
        v = item["locales"][language]
        cta = {"en":"View context","es":"Ver contexto","de":"Kontext ansehen"}[language]
        e = lambda s: html.escape(s, quote=False)
        a = html.escape
        note = next((n for n in LIB["notes"] if n.get("skill") == item["id"]), None)
        note_label = LIB["labels"][language]["note"]
        extra = f' · <a class="document-link" href="workbench/#note-{note["id"]}">{note_label}</a>' if note else ""
        route_ids = " ".join(key for key, route in DATA["routes"].items() if item["id"] in route["skills"])
        t = DATA["labels"][language]
        expanded = item.get("expanded", {}).get(language)
        more = f'<details class="market-note"><summary>{e(t["details"])}</summary><p><strong>{e(t["equipment"])}:</strong> {e(expanded[0])}</p><p><strong>{e(t["scope"])}:</strong> {e(expanded[1])}</p></details>' if expanded else ""
        output.append(f'''                    <article class="market-skill" data-market-skill data-area="{a(v["area"])}" data-level="{a(v["level"])}" data-topic="{a(item["topic"])}" data-routes="{a(route_ids)}" data-skill-key="{item["id"]}">
                        <div><h3>{e(v["name"])}</h3><p>{e(v["context"])}</p></div>
                        <div><p class="market-evidence">{e(display_level(language, v["level"]))}</p><p>{e(v["detail"])}</p><a class="document-link" href="{v["link"]}">{cta}</a>{extra}{more}</div>
                    </article>''')
    return "\n".join(output)
def render_partial(language):
    name = {"en":"international","es":"spain","de":"germany"}[language]
    source = (ROOT / "data/market" / f"{name}-sections.html").read_text(encoding="utf-8")
    if source.count("<!-- COMMON-SKILLS -->") != 1:
        raise SystemExit("Missing or duplicated shared catalogue marker")
    if source.count("<!-- COMMON-SKILL-COUNT -->") != 1:
        raise SystemExit("Missing or duplicated shared catalogue count marker")
    source = source.replace("<!-- COMMON-SKILL-COUNT -->", str(len(DATA["skills"])))
    topics = "".join(f'<option value="{html.escape(key)}">{html.escape(labels[language], quote=False)}</option>' for key, labels in DATA["topics"].items())
    routes = "".join(f'<option value="{html.escape(key)}">{html.escape(route["labels"][language], quote=False)}</option>' for key, route in DATA["routes"].items())
    return source.replace("<!-- COMMON-ROUTES -->", routes).replace("<!-- COMMON-TOPICS -->", topics).replace("<!-- COMMON-SKILLS -->", render_rows(language))

def marked(key, text):
    return f"<!-- {key}:BEGIN -->\n{text}<!-- {key}:END -->\n"

def replace_marked(source, key, text=""):
    import re
    pattern = rf"<!-- {re.escape(key)}:BEGIN -->\n.*?<!-- {re.escape(key)}:END -->\n"
    result, count = re.subn(pattern, lambda _: text, source, flags=re.S)
    if count != 1:
        raise SystemExit(f"Invalid generated block: {key}")
    return result

def hub(lang):
    t = json.loads((ROOT / "data/market/recruitment.json").read_text(encoding="utf-8"))[lang]
    e = lambda s: html.escape(s, quote=False)
    a = html.escape
    root = ("" if lang == "en" else "../") + "assets/documents/"
    cv = root + ({"es":"reviewed/es/Jhon-M-Cuenca_CV_Perfil-General_ES.pdf","en":"reviewed/en/Jhon-M-Cuenca_CV_General-Laboratory_EN.pdf","de":"reviewed/de/Jhon-M-Cuenca_CV_Labor-Allgemein_DE.pdf"}[lang])
    links = [cv,"#education","#"+t["skills"],"#"+t["docs"],"#contact"]
    t["cards"].append(LIB["labels"][lang]["library"])
    links.append("workbench/#scientific-library")
    files = [cv,root+"europass-clinical-biomedical-laboratory.pdf",root+"europass-laboratory-operations.pdf"]
    files += [root+lang+"/"+n+".pdf" for n in t["names"]]
    body = "\n".join(f'                    <article class="market-card"><h3>{e(title)}</h3><a class="document-link" href="{link}">{e(title)}</a></article>' for title,link in zip(t["cards"],links))
    r = DATA["labels"][lang]
    route_cards = "\n".join(f'                    <article class="market-card"><h3>{e(route["labels"][lang])}</h3><p>{e(r["routeIntro"])}</p><a class="document-link" href="?focus={a(key)}#{a(t["skills"])}">{e(r["view"])}</a></article>' for key, route in DATA["routes"].items())
    cv = json.loads((ROOT / "data/market/cv.json").read_text(encoding="utf-8"))[lang]
    cv_cards = []
    models = json.loads((ROOT / "data/market/cv-public-models.json").read_text(encoding="utf-8"))
    preview = {"es":"Ver PDF","en":"View PDF","de":"PDF ansehen"}[lang]
    download = {"es":"Descargar PDF","en":"Download PDF","de":"PDF herunterladen"}[lang]
    # Keep every curated PDF accessible; distinguish the initial choice from the full archive.
    cv_meta = {
        "es": {"language":"Español", "pages":"2 páginas", "other":"Otras especialidades", "master":"CV maestro", "masterFile":"Jhon-M-Cuenca_CV_Maestro_ES.pdf", "masterIntro":"Trayectoria completa · 6 páginas", "general":"Una visión general de la formación clínica, la investigación y el trabajo analítico.", "clinical":"Formación clínica, gestión de muestras y técnicas de laboratorio.", "research":"Prácticas en inmunología, biología molecular y cultivo celular.", "analytical":"Biomasa, análisis instrumental y documentación de laboratorio."},
        "en": {"language":"English", "pages":"2 pages", "other":"Other specialties", "master":"Master CV", "masterFile":"Jhon-M-Cuenca_CV_Master_EN.pdf", "masterIntro":"Complete professional background · 6 pages", "general":"An overview of clinical training, research and analytical laboratory work.", "clinical":"Clinical training, sample management and laboratory techniques.", "research":"Placement experience in immunology, molecular biology and cell culture.", "analytical":"Biomass, instrumental analysis and laboratory documentation."},
        "de": {"language":"Deutsch", "pages":"2 Seiten", "other":"Weitere Fachrichtungen", "master":"Master-Lebenslauf", "masterFile":"Jhon-M-Cuenca_CV_Master_DE.pdf", "masterIntro":"Vollständiger beruflicher Werdegang · 6 Seiten", "general":"Überblick über klinische Ausbildung, Forschung und analytische Laborarbeit.", "clinical":"Klinische Ausbildung, Probenmanagement und Labortechniken.", "research":"Praktika in Immunologie, Molekularbiologie und Zellkultur.", "analytical":"Biomasse, instrumentelle Analytik und Labordokumentation."},
    }[lang]
    def cv_card(role, item, description="", master=False):
        url = root + "reviewed/" + lang + "/" + item["filename"]
        meta = cv_meta["masterIntro"] if master else cv_meta["language"] + " · " + cv_meta["pages"]
        cls = " cv-card--general" if role == "general" else " cv-card--master" if master else ""
        detail = f'<p>{e(description)}</p>' if description else ""
        return f'<article class="market-card cv-card{cls}" data-public-cv="{a(role)}"><h3>{e(item["label"])}</h3>{detail}<p class="cv-card-meta">{e(meta)}</p><div class="market-actions"><a class="document-link" href="{a(url)}" target="_blank" rel="noopener noreferrer" data-cv-preview aria-label="{a(preview+": "+item["label"])}">{e(preview)}</a><a class="document-link" href="{a(url)}" download="{a(item["filename"])}" data-cv-download aria-label="{a(download+": "+item["label"])}">{e(download)}</a></div></article>'
    primary = ("general", "research", "clinical", "analytical")
    primary_cards = "\n".join(cv_card(role, models[role][lang], cv_meta[role]) for role in primary)
    other_cards = "\n".join(cv_card(role, model[lang]) for role,model in models.items() if role not in primary)
    master_card = cv_card("master", {"label":cv_meta["master"], "filename":cv_meta["masterFile"]}, master=True)
    cv_cards = f'<div class="market-grid cv-primary-grid">{primary_cards}</div><details class="cv-specialties"><summary>{e(cv_meta["other"])} ({len(models)-len(primary)})</summary><div class="market-grid">{other_cards}</div></details>{master_card}'
    builder = json.loads((ROOT / "data/market/cv-builder-ui.json").read_text(encoding="utf-8"))[lang]
    builder_url = ("" if lang == "en" else "../") + "cv-builder/?lang=" + lang
    return f'''            <section class="sequence-section market-section" id="recruitment-hub" data-sequence-section aria-labelledby="recruitment-title">
                <div class="section-kicker">{e(t["title"])}</div>
                <h2 id="recruitment-title">{e(t["title"])}</h2><p class="market-intro">{e(t["intro"])}</p>
                <div class="cv-builder" id="cv-builder" data-cv-builder data-cv-lang="{lang}" aria-label="{a(builder["title"])}">
                    <h3>{e(builder["title"])}</h3><p>{e(builder["intro"])}</p><p data-cv-status role="status">{e(builder["loading"])}</p><a class="document-link" href="{a(builder_url)}">{e(builder["full"])}</a>
                </div>
                <div class="market-grid market-doc-grid">
{body}
                </div>
                <div class="market-panel"><h3>{e(r["routes"])}</h3><div class="market-grid">
{route_cards}
                </div><a class="document-link" href="workbench/#evidence-gallery">{e(LIB["labels"][lang]["galleryLink"])}</a></div>
                <div class="market-panel cv-document-panel"><h3>{e(cv["cvMenu"])}</h3><p>{e(cv["cvMenuIntro"])}</p>
{cv_cards}
                </div>
            </section>
'''

def refresh_hub(source,lang):
    return replace_marked(source,"RECRUITMENT-HUB",marked("RECRUITMENT-HUB",hub(lang)))

def e(value): return html.escape(value, quote=False)
def a(value): return html.escape(value, quote=True)

def note_html(n, lang):
    t = LIB["labels"][lang]
    title,body,scope = n[lang]
    extra = f'<a class="document-link" href="#{n["evidence"]}">{e(t["context"])}</a>' if n.get("evidence") else ""
    references = n.get("references") or [{"label":n["source"], "url":n["url"]}]
    sources = "".join(f'<a class="document-link" href="{a(ref["url"])}" target="_blank" rel="noopener noreferrer">{e(t["ref"])}: {e(ref["label"])}</a>' for ref in references)
    details = ""
    for key in ("checks", "limits"):
        text = n.get(key, {}).get(lang)
        if text:
            details += f'<p class="market-note"><strong>{e(t[key])}:</strong> {e(text)}</p>'
    reviewed = f'<p class="market-note note-review">{e(t.get("reviewed", "Editorial review"))}: <time datetime="{a(n["reviewed"])}">{e(n["reviewed"])}</time></p>' if n.get("reviewed") else ""
    return f'<article class="market-card scientific-note" data-reveal id="note-{n["id"]}"><h4>{e(title)}</h4><p>{e(body)}</p>{details}<p class="market-note"><strong>{e(t["scope"])}:</strong> {e(scope)}</p>{reviewed}<div class="market-actions">{sources}{extra}</div></article>'

def evidence_gallery(lang):
    t = LIB["labels"][lang]
    b = LIB["gallery"]["bradford"]
    title, x, y, points, fitted, caption = b[lang]
    dots = "".join(f'<circle cx="{52 + px * 480:.2f}" cy="{280 - py * 155:.2f}" r="4.5" fill="#168ca5" stroke="currentColor" stroke-width="1"/>' for px, py in b["values"])
    end = b["fit"][0] * .83 + b["fit"][1]
    grid = "".join(f'<line x1="52" y1="{280 - n * 31}" x2="484" y2="{280 - n * 31}" stroke="currentColor" opacity=".15"/><text x="45" y="{284 - n * 31}" text-anchor="end">{n/5:.1f}</text>' for n in range(8))
    ticks = "".join(f'<text x="{52 + n * 48}" y="298" text-anchor="middle">{n/10:.1f}</text>' for n in range(10))
    table = "".join(f"<tr><td>{px:.3f}</td><td>{py:.3f}</td></tr>" for px, py in b["values"])
    plot = f'<svg viewBox="0 0 510 340" width="100%" role="img" aria-labelledby="bradford-plot-title"><title id="bradford-plot-title">{e(title)} — R² {b["reportedR2"]}</title><g font-size="10" fill="currentColor">{grid}{ticks}<line x1="52" y1="32" x2="52" y2="280" stroke="currentColor"/><line x1="52" y1="280" x2="484" y2="280" stroke="currentColor"/><text x="268" y="324" text-anchor="middle">{e(x)}</text><text transform="translate(12 155) rotate(-90)" text-anchor="middle">{e(y)}</text><line x1="52" y1="{280 - b["fit"][1] * 155:.2f}" x2="{52 + .83 * 480:.2f}" y2="{280 - end * 155:.2f}" stroke="#b98136" stroke-width="2" stroke-dasharray="5 4"/>{dots}<circle cx="62" cy="17" r="4" fill="#168ca5"/><text x="73" y="20">{e(points)}</text><line x1="270" y1="17" x2="292" y2="17" stroke="#b98136" stroke-width="2" stroke-dasharray="5 4"/><text x="299" y="20">{e(fitted)}</text></g></svg>'
    p = LIB["gallery"]["layout"][lang]
    blocks = [(24,54,224,48,p[2]),(262,54,224,48,p[3]),(24,164,148,48,p[5]),(181,164,148,48,p[6]),(338,164,148,48,p[7]),(24,232,462,48,p[8])]
    boxes = "".join(f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="6" fill="#168ca5" fill-opacity=".12" stroke="currentColor" stroke-opacity=".45"/><text x="{bx + bw/2:g}" y="{by + bh/2 + 4:g}" text-anchor="middle">{e(label)}</text>' for bx,by,bw,bh,label in blocks)
    plan = f'<svg viewBox="0 0 510 310" width="100%" role="img" aria-labelledby="layout-plot-title"><title id="layout-plot-title">{e(p[0])}</title><g fill="currentColor" font-size="11"><rect x="12" y="12" width="486" height="110" rx="9" fill="none" stroke="currentColor" opacity=".55"/><rect x="12" y="134" width="486" height="164" rx="9" fill="none" stroke="currentColor" opacity=".55"/><text x="24" y="34" font-weight="bold">{e(p[1])}</text><text x="24" y="151" font-weight="bold">{e(p[4])}</text>{boxes}</g></svg>'
    return f'''<div class="market-panel" id="evidence-gallery"><h3>{e(t["gallery"])}</h3><p>{e(t["galleryIntro"])}</p><div class="market-grid">
                    <article class="market-card"><h4>{e(title)}</h4>{plot}<p class="market-note">{e(caption)}</p><details><summary>{e(points)}</summary><table><thead><tr><th scope="col">{e(x)}</th><th scope="col">{e(y)}</th></tr></thead><tbody>{table}</tbody></table></details></article>
                    <article class="market-card"><h4>{e(p[0])}</h4>{plan}<p class="market-note">{e(p[9])}</p></article>
                </div></div>'''

def library(lang):
    t = LIB["labels"][lang]
    tech = "\n".join(note_html(n,lang) for n in LIB["notes"] if n["kind"]=="technical")
    reading = "\n".join(note_html(n,lang) for n in LIB["notes"] if n["kind"]=="reading")
    flows = []
    for item in LIB["flows"]:
        title,steps,limit = item[lang]
        steps_html = "".join(f"<li>{e(s)}</li>" for s in steps)
        flows.append(f'                    <article class="market-card" data-reveal><h4>{e(title)}</h4><ol class="science-flow">{steps_html}</ol><p class="market-note">{e(limit)}</p></article>')
    flow_html = "\n".join(flows)
    projects = []
    for item in LIB["projects"]:
        bullets = "".join(f"<li>{e(line)}</li>" for line in item["extra"][lang])
        projects.append(f'                    <article class="market-card" data-reveal id="academic-{item["id"]}"><h4>{e(item[lang][0])}</h4><p class="market-evidence">{e(item[lang][1])}</p><p>{e(item[lang][2])}</p><details><summary>{e(t["projectDetail"])}</summary><ul>{bullets}</ul></details></article>')
    projects = "\n".join(projects)
    cases = "\n".join(f'                    <article class="market-card" data-reveal id="case-{item["id"]}"><h4>{e(item[lang][0])}</h4><p class="market-evidence">{e(item[lang][1])}</p><p><strong>{e(t["observations"])}:</strong> {e(item[lang][2])}</p><p><strong>{e(t["interpretation"])}:</strong> {e(item[lang][3])}</p></article>' for item in LIB["cases"])
    exhibit = LIB["exhibit"]
    title, caption, x, y = exhibit[lang]
    values = "".join(f"<tr><td>{row[0]:.2f}</td><td>{row[1]:.2f}</td></tr>" for row in exhibit["values"])
    evidence = f'<div class="market-panel" id="evidence-{exhibit["id"]}"><h4>{e(title)}</h4><p>{e(caption)}</p><table><thead><tr><th scope="col">{e(x)}</th><th scope="col">{e(y)}</th></tr></thead><tbody>{values}</tbody></table></div>'
    return f'''            <section class="workbench-section market-section" id="scientific-library" aria-labelledby="scientific-library-title">
                <div class="section-kicker" data-reveal>{e(t["library"])}</div><h2 id="scientific-library-title" data-reveal>{e(t["library"])}</h2><p class="market-intro" data-reveal>{e(t["intro"])}</p><p class="market-note">{e(t["date"])}</p>
                <h3>{e(t["technical"])}</h3><div class="market-grid">
{tech}
                </div><h3>{e(t["reading"])}</h3><div class="market-grid">
{reading}
                </div><h3>{e(t["workflow"])}</h3><p class="market-intro">{e(t["flowintro"])}</p><div class="market-grid">
{flow_html}
                </div><h3 id="academic-projects">{e(t["projects"])}</h3><div class="market-grid">
{projects}
                </div><h3 id="experimental-cases">{e(t["cases"])}</h3><div class="market-grid">
{cases}
                </div><h3 id="experimental-evidence">{e(t["exhibit"])}</h3>{evidence}
                {evidence_gallery(lang)}
            </section>
'''

def refresh_library(source, lang):
    return replace_marked(source, "SCIENTIFIC-LIBRARY", marked("SCIENTIFIC-LIBRARY", library(lang)))
