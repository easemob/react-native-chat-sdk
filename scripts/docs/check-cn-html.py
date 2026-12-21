#!/usr/bin/env python3
"""Check docs/build/cn from the root of a Chinese SDK worktree."""

import argparse
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.hrefs = set()
        self.title = ""
        self.in_title = False
        self.text = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "a":
            self.in_title = "title" in (attrs.get("class") or "").split()
            if attrs.get("href"):
                self.hrefs.add(attrs["href"])

    def handle_endtag(self, tag):
        if tag == "a":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        self.text.append(data)


def check(version):
    root = Path("docs/build/cn").resolve()
    if not (root / "index.html").is_file():
        sys.exit("Missing docs/build/cn/index.html")

    expected = f"Chat SDK for React Native {version}"
    pages = {path: Page(path) for path in sorted(root.rglob("*.html"))}
    errors = []
    links = 0
    for path, page in pages.items():
        name = path.relative_to(root)
        if page.title.strip() != expected:
            errors.append(f"{name}: expected {expected!r}, got {page.title!r}")
        if re.search(r"\bDefined\s+in\b", " ".join(page.text)):
            errors.append(f"{name}: leftover 'Defined in'")
        for href in sorted(page.hrefs):
            url = urlsplit(href)
            if url.scheme or url.netloc or href == "#":
                continue
            links += 1
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if target not in pages:
                errors.append(f"{name}: missing page: {href}")
            elif url.fragment and unquote(url.fragment) not in pages[target].ids:
                errors.append(f"{name}: missing anchor: {href}")

    print(f"HTML {version}: {len(pages)} pages, {links} links, {len(errors)} errors")
    for error in errors[:10]:
        print(error, file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("SDK_VERSION")
    try:
        sys.exit(check(parser.parse_args().SDK_VERSION))
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
