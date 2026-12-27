#!/usr/bin/env python3
"""Validate the static OpenFW website and project metadata."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import hashlib
import json
import re


ROOT = Path(__file__).resolve().parents[1]
PROJECTS_JSON = ROOT / "projects.json"
APACHE_HASH = "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30"
APACHE_URL = "https://www.apache.org/licenses/LICENSE-2.0"
REQUIRED_PROJECT_FIELDS = {
    "id",
    "name",
    "description",
    "label",
    "type",
    "category",
    "target",
    "status",
    "statusClass",
    "featured",
    "license",
    "licenseUrl",
    "documentation",
    "documentationUrl",
    "repository",
    "repositoryUrl",
    "pageUrl",
    "image",
    "roadmap",
}
ALLOWED_STATUS_CLASSES = {"status-dev", "status-planned", "status-open", "status-progress"}
ROADMAP_STATUSES = {"Planned", "Research", "In Progress", "Completed", "On Hold"}
# Verified against the actual GitHub repositories: HellFireOS publishes an
# Apache-2.0 LICENSE file; the PanaCore repository has no LICENSE file yet
# (its monorepo copy under projects/panacore/ remains Apache-2.0).
EXPECTED_LICENSES = {
    "panacore": ("Not specified yet", None),
    "hellfireos": ("Apache-2.0", APACHE_URL),
}
KNOWLEDGE_CATEGORY_IDS = [
    "firmware-architecture",
    "hardware-research",
    "reverse-engineering",
    "bootloaders",
    "linux-embedded",
    "custom-firmware",
    "hardware-repair",
    "open-source-licensing",
    "digital-preservation",
    "security-research",
]
EVIDENCE_LEVELS = {"Verified", "Experimental", "Hypothesis", "Community contribution"}
DEVICE_CATEGORIES = [
    "Blu-ray & DVD Players",
    "Streaming Devices",
    "Routers & Networking",
    "Computers",
    "Embedded Systems",
    "Game Consoles",
    "Other Consumer Electronics",
]
RESEARCH_STATUSES = [
    "Undocumented",
    "Not Yet Researched",
    "Research in Progress",
    "Partially Documented",
    "Documented",
    "Supported by an OpenFW Project",
]
DEVICE_SPEC_FIELDS = [
    "releaseYear",
    "hardwareRevision",
    "processor",
    "ram",
    "storage",
    "originalOs",
    "bootloader",
    "repairability",
]
CARD_FIELDS = ("name", "description", "label", "type", "target", "status", "license", "documentation")
PAGE_FIELDS = ("name", "description", "type", "target", "status", "license", "documentation")


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.ids = []
        self.links = []
        self.assets = []
        self.anchor_depth = 0
        self.nested_anchors = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "html":
            self.lang = attributes.get("lang")
        if "id" in attributes:
            self.ids.append(attributes["id"])
        if tag == "a":
            self.links.append(attributes.get("href", ""))
            if self.anchor_depth:
                self.nested_anchors = True
            self.anchor_depth += 1
        if tag in {"link", "script", "img"}:
            reference = attributes.get("href") if tag == "link" else attributes.get("src")
            if reference:
                self.assets.append(reference)

    def handle_endtag(self, tag):
        if tag == "a" and self.anchor_depth:
            self.anchor_depth -= 1


def normalize_text(text):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", text)).strip()


def is_external(reference):
    return reference.startswith(("http://", "https://", "mailto:", "tel:", "data:"))


def html_files():
    return (
        sorted(ROOT.glob("*.html"))
        + sorted((ROOT / "projects").glob("*.html"))
        + sorted((ROOT / "devices").glob("*.html"))
    )


def validate_html(errors):
    for file in html_files():
        parser = PageParser()
        parser.feed(file.read_text(encoding="utf-8"))
        relative = file.relative_to(ROOT)

        if parser.lang != "en":
            errors.append(f"{relative}: html lang must be 'en'")
        if len(parser.ids) != len(set(parser.ids)):
            errors.append(f"{relative}: duplicate id values")
        if parser.nested_anchors:
            errors.append(f"{relative}: nested anchors")

        for href in parser.links:
            if not href or href.startswith("#"):
                target = file
                fragment = href[1:] if href.startswith("#") else ""
            elif is_external(href):
                continue
            else:
                parsed = urlsplit(href)
                target = (file.parent / parsed.path).resolve()
                fragment = parsed.fragment

            if not target.exists():
                errors.append(f"{relative}: missing internal link target {href}")
                continue
            if fragment and target.suffix == ".html":
                target_text = target.read_text(encoding="utf-8", errors="ignore")
                if not re.search(r'id=["\']' + re.escape(fragment) + r'["\']', target_text):
                    errors.append(f"{relative}: missing fragment #{fragment} in {target.relative_to(ROOT)}")

        for reference in parser.assets:
            if is_external(reference):
                continue
            parsed = urlsplit(reference)
            target = (file.parent / parsed.path).resolve()
            if not target.exists():
                errors.append(f"{relative}: missing asset {reference}")


def validate_markdown_links(errors):
    link_pattern = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
    for file in sorted(ROOT.rglob("*.md")):
        if ".git" in file.parts:
            continue
        text = file.read_text(encoding="utf-8")
        for match in link_pattern.findall(text):
            reference = match.split()[0].strip("<>")
            if not reference or reference.startswith("#") or is_external(reference):
                continue
            parsed = urlsplit(reference)
            target = (file.parent / parsed.path).resolve()
            if not target.exists():
                errors.append(f"{file.relative_to(ROOT)}: missing Markdown link target {reference}")


def validate_projects(errors):
    try:
        data = json.loads(PROJECTS_JSON.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        errors.append(f"projects.json: {error}")
        return

    projects = data.get("projects") if isinstance(data, dict) else None
    if not isinstance(projects, list):
        errors.append("projects.json: projects must be an array")
        return

    ids = set()
    for project in projects:
        if not isinstance(project, dict):
            errors.append("projects.json: project entries must be objects")
            continue
        missing = REQUIRED_PROJECT_FIELDS - set(project)
        if missing:
            errors.append(f"projects.json: {project.get('id', '<unknown>')} missing {', '.join(sorted(missing))}")
            continue

        project_id = project["id"]
        if project_id in ids:
            errors.append(f"projects.json: duplicate project id {project_id}")
        ids.add(project_id)

        if project["statusClass"] not in ALLOWED_STATUS_CLASSES:
            errors.append(f"projects.json: invalid statusClass for {project_id}")
        expected_license, expected_license_url = EXPECTED_LICENSES.get(project_id, (None, None))
        if expected_license is not None and project["license"] != expected_license:
            errors.append(f"projects.json: {project_id} license must be {expected_license!r} (verified against its GitHub repository)")
        if expected_license_url is not None and project["licenseUrl"] != expected_license_url:
            errors.append(f"projects.json: {project_id} licenseUrl must be the official Apache-2.0 URL")
        if expected_license_url is None and project_id in EXPECTED_LICENSES and project["licenseUrl"] is not None:
            errors.append(f"projects.json: {project_id} licenseUrl must be null while no license is specified")
        if project["documentation"] != "Available":
            errors.append(f"projects.json: {project_id} documentation must be Available")
        if not isinstance(project["category"], str) or not project["category"]:
            errors.append(f"projects.json: {project_id} category must be a non-empty string")
        if not isinstance(project["featured"], bool):
            errors.append(f"projects.json: {project_id} featured must be a boolean")
        repository = project["repository"]
        if not isinstance(repository, str) or not re.fullmatch(r"[\w.-]+/[\w.-]+", repository):
            errors.append(f"projects.json: {project_id} repository must be an owner/name string")
        elif project["repositoryUrl"] != f"https://github.com/{repository}":
            errors.append(f"projects.json: {project_id} repositoryUrl must match repository ({repository})")
        image = project["image"]
        if image is not None and not (isinstance(image, str) and not is_external(image) and (ROOT / image).exists()):
            errors.append(f"projects.json: {project_id} image must be null or an existing relative path")
        roadmap = project["roadmap"]
        if not isinstance(roadmap, list) or not roadmap:
            errors.append(f"projects.json: {project_id} roadmap must be a non-empty array")
        else:
            for item in roadmap:
                if not isinstance(item, dict) or not item.get("title") or item.get("status") not in ROADMAP_STATUSES:
                    errors.append(f"projects.json: {project_id} roadmap items need a title and a status in {sorted(ROADMAP_STATUSES)}")
                    break

        for field in ("documentationUrl", "pageUrl"):
            reference = project[field]
            if not isinstance(reference, str) or is_external(reference):
                errors.append(f"projects.json: {project_id} {field} must be a relative path")
            elif not (ROOT / reference).exists():
                errors.append(f"projects.json: {project_id} {field} target does not exist")

        repository_url = project["repositoryUrl"]
        if repository_url is not None and not (
            isinstance(repository_url, str) and repository_url.startswith("https://github.com/baummarder/")
        ):
            errors.append(f"projects.json: {project_id} repositoryUrl is not a verified OpenFW GitHub URL")

        validate_project_scope(errors, project)

    index_text = (ROOT / "index.html").read_text(encoding="utf-8")
    card_ids = set(re.findall(r'<article[^>]*data-project="([^"]+)"[^>]*>', index_text))
    if card_ids != ids:
        errors.append("index.html: project card ids do not match projects.json")


def validate_project_scope(errors, project):
    project_id = project["id"]
    index_text = (ROOT / "index.html").read_text(encoding="utf-8")
    card_match = re.search(
        r'<article[^>]*data-project="' + re.escape(project_id) + r'"[^>]*>(.*?)</article>',
        index_text,
        re.S,
    )
    if not card_match:
        errors.append(f"index.html: missing project card {project_id}")
    else:
        validate_static_fields(errors, card_match.group(1), project, f"index.html {project_id}", CARD_FIELDS)
        if f'data-category="{project["category"]}"' not in card_match.group(0):
            errors.append(f"index.html {project_id}: card data-category does not match projects.json")
        if f'data-status="{project["status"]}"' not in card_match.group(0):
            errors.append(f"index.html {project_id}: card data-status does not match projects.json")
        if f'data-github-project="{project["repository"]}"' not in card_match.group(0):
            errors.append(f"index.html {project_id}: card data-github-project does not match projects.json")

    page = ROOT / project["pageUrl"]
    page_text = page.read_text(encoding="utf-8")
    scope_match = re.search(
        r'<main[^>]*data-project="' + re.escape(project_id) + r'"[^>]*>(.*?)</main>',
        page_text,
        re.S,
    )
    if not scope_match:
        errors.append(f"{project['pageUrl']}: missing data-project scope")
    else:
        validate_static_fields(errors, scope_match.group(1), project, project["pageUrl"], PAGE_FIELDS)

    if f'data-link-field="pageUrl"' not in index_text:
        errors.append("index.html: project page links are missing data-link-field")
    if project.get("licenseUrl") and f'data-link-field="licenseUrl"' not in page_text:
        errors.append(f"{project['pageUrl']}: official license link is missing data-link-field")

    if project.get("licenseUrl"):
        official_link = re.search(
            r'<a[^>]*href="([^"]+)"[^>]*data-link-field="licenseUrl"',
            page_text,
        )
        if not official_link or official_link.group(1) != project["licenseUrl"]:
            errors.append(f"{project['pageUrl']}: official license link is incorrect")
    elif 'data-link-field="licenseUrl"' in page_text:
        errors.append(f"{project['pageUrl']}: license link present but no licenseUrl is specified")

    for item in project.get("roadmap", []):
        if isinstance(item, dict) and item.get("title") and item["title"] not in page_text:
            errors.append(f"{project['pageUrl']}: roadmap item missing from static HTML: {item['title']}")


def validate_static_fields(errors, scope, project, label, fields):
    for field in fields:
        expected = str(project[field])
        matches = re.findall(
            r'data-field="' + re.escape(field) + r'"[^>]*>(.*?)</[^>]+>',
            scope,
            re.S,
        )
        if not matches:
            errors.append(f"{label}: missing static data-field {field}")
            continue
        for match in matches:
            actual = normalize_text(match)
            if actual != expected:
                errors.append(f"{label}: {field} is '{actual}', expected '{expected}'")


def _load_json(errors, name):
    try:
        return json.loads((ROOT / name).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        errors.append(f"{name}: {error}")
        return None


def validate_knowledge_and_devices(errors):
    knowledge = _load_json(errors, "knowledge.json")
    devices_data = _load_json(errors, "devices.json")
    projects_data = _load_json(errors, "projects.json")
    if knowledge is None or devices_data is None or projects_data is None:
        return
    project_ids = {p.get("id") for p in projects_data.get("projects", []) if isinstance(p, dict)}

    category_ids = [c.get("id") for c in knowledge.get("categories", []) if isinstance(c, dict)]
    if category_ids != KNOWLEDGE_CATEGORY_IDS:
        errors.append("knowledge.json: category ids must match the Knowledge Base category list")

    device_ids = {d.get("id") for d in devices_data.get("devices", []) if isinstance(d, dict)}
    article_ids = set()
    kb_text = (ROOT / "knowledge-base.html").read_text(encoding="utf-8") if (ROOT / "knowledge-base.html").exists() else ""
    required_article = {"id", "title", "description", "category", "date", "updated", "author",
                        "evidence", "status", "featured", "tags", "devices", "projects", "references", "file"}
    for article in knowledge.get("articles", []):
        if not isinstance(article, dict) or required_article - set(article):
            errors.append(f"knowledge.json: article missing fields: {article.get('id') if isinstance(article, dict) else article}")
            continue
        article_ids.add(article["id"])
        if article["category"] not in KNOWLEDGE_CATEGORY_IDS:
            errors.append(f"knowledge.json: {article['id']} has unknown category {article['category']}")
        if article["evidence"] not in EVIDENCE_LEVELS:
            errors.append(f"knowledge.json: {article['id']} has unknown evidence level {article['evidence']}")
        if article["status"] != "Published":
            errors.append(f"knowledge.json: {article['id']} status must be Published")
        if not isinstance(article["featured"], bool):
            errors.append(f"knowledge.json: {article['id']} featured must be a boolean")
        for field in ("date", "updated"):
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(article[field])):
                errors.append(f"knowledge.json: {article['id']} {field} must be YYYY-MM-DD")
        if not (ROOT / article["file"]).exists():
            errors.append(f"knowledge.json: {article['id']} file does not exist: {article['file']}")
        for device_ref in article["devices"]:
            if device_ref not in device_ids:
                errors.append(f"knowledge.json: {article['id']} references unknown device {device_ref}")
        for project_ref in article["projects"]:
            if project_ref not in project_ids:
                errors.append(f"knowledge.json: {article['id']} references unknown project {project_ref}")
        if article["title"] not in kb_text:
            errors.append(f"knowledge-base.html: article title missing from static page: {article['title']}")
        if f'data-category="{article["category"]}"' not in kb_text:
            errors.append(f"knowledge-base.html: no article card for category {article['category']}")

    if devices_data.get("categories") != DEVICE_CATEGORIES:
        errors.append("devices.json: categories must match the Device Database category list")
    if devices_data.get("researchStatuses") != RESEARCH_STATUSES:
        errors.append("devices.json: researchStatuses must match the allowed status list")
    devices_text = (ROOT / "devices.html").read_text(encoding="utf-8") if (ROOT / "devices.html").exists() else ""
    required_device = {"id", "manufacturer", "model", "category", "openFirmwareCompatibility",
                       "researchStatus", "projects", "relatedArticles", "documentation", "sources"} | set(DEVICE_SPEC_FIELDS)
    for device in devices_data.get("devices", []):
        if not isinstance(device, dict) or required_device - set(device):
            errors.append(f"devices.json: device missing fields: {device.get('id') if isinstance(device, dict) else device}")
            continue
        label = device["id"]
        if device["category"] not in DEVICE_CATEGORIES:
            errors.append(f"devices.json: {label} has unknown category {device['category']}")
        if device["researchStatus"] not in RESEARCH_STATUSES:
            errors.append(f"devices.json: {label} has unknown research status {device['researchStatus']}")
        for field in DEVICE_SPEC_FIELDS:
            value = device[field]
            if value is not None and not isinstance(value, (str, int)):
                errors.append(f"devices.json: {label} {field} must be a string, number, or null")
        for project_ref in device["projects"]:
            if project_ref not in project_ids:
                errors.append(f"devices.json: {label} references unknown project {project_ref}")
        for article_ref in device["relatedArticles"]:
            if article_ref not in article_ids:
                errors.append(f"devices.json: {label} references unknown article {article_ref}")
        for doc in device["documentation"]:
            url = doc.get("url", "") if isinstance(doc, dict) else ""
            if url and not is_external(url) and not (ROOT / url).exists():
                errors.append(f"devices.json: {label} documentation target does not exist: {url}")
        if device["manufacturer"] not in devices_text or device["model"] not in devices_text:
            errors.append(f"devices.html: device missing from static page: {device['manufacturer']} {device['model']}")
        profile = ROOT / "devices" / f"{device['id']}.html"
        if not profile.exists():
            errors.append(f"devices.json: {label} profile page missing: devices/{device['id']}.html")
        elif device["model"] not in profile.read_text(encoding="utf-8"):
            errors.append(f"devices/{device['id']}.html: model missing from profile page")


def validate_license_files(errors):
    for project_id in ("panacore", "hellfireos"):
        license_file = ROOT / "projects" / project_id / "LICENSE"
        if not license_file.exists():
            errors.append(f"projects/{project_id}/LICENSE: missing")
            continue
        content = license_file.read_bytes()
        digest = hashlib.sha256(content).hexdigest()
        if digest != APACHE_HASH:
            errors.append(f"projects/{project_id}/LICENSE: does not match the official Apache-2.0 text")

    root_license = (ROOT / "LICENSE").read_text(encoding="utf-8", errors="ignore")
    if "GNU AFFERO GENERAL PUBLIC LICENSE" not in root_license or "Version 3" not in root_license:
        errors.append("LICENSE: root website license is not AGPL-3.0")


def main():
    errors = []
    validate_html(errors)
    validate_markdown_links(errors)
    validate_projects(errors)
    validate_knowledge_and_devices(errors)
    validate_license_files(errors)

    if errors:
        print("OpenFW validation failed:")
        for error in errors:
            print(f"- {error}")
        raise SystemExit(1)

    print("OpenFW validation passed.")


if __name__ == "__main__":
    main()
