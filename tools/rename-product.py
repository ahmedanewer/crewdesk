#!/usr/bin/env python3
"""Rename this product everywhere in the repository with one command.

It rewrites the display name, the lowercase slug and the UPPER-CASE form across
source, config, docs and file names, then reports anything left over.

Usage:
    python3 tools/rename-product.py --from CrewDesk --to NovaDesk
    python3 tools/rename-product.py --from CrewDesk --to "Night Shift" --slug nightshift
    python3 tools/rename-product.py --from CrewDesk --to NovaDesk --dry-run

Options:
    --from       Current display name (as it appears in the UI and docs).
    --to         New display name.
    --slug       New lowercase slug. Defaults to the display name, lowercased,
                 with everything that is not a letter or digit removed.
    --from-slug  Current lowercase slug, if it is not the lowercase of --from.
    --dry-run    Show what would change without writing anything.
"""

from __future__ import annotations

import argparse
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

SKIP_DIRS = {
    ".git",
    "node_modules",
    "dist",
    "dist-server",
    "dist-electron",
    "models",
    "__pycache__",
    ".vite",
}
SKIP_FILES = {"tools/rename-product.py"}
BINARY_EXT = {
    ".png", ".jpg", ".jpeg", ".ico", ".gif", ".webp", ".bmp", ".avif",
    ".woff", ".woff2", ".ttf", ".otf", ".onnx", ".db", ".sqlite",
    ".zip", ".pdf", ".mp4", ".mp3", ".wav",
}


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def build_rules(args) -> list[tuple[str, str]]:
    from_display, to_display = args.from_name, args.to_name
    from_slug = args.from_slug or slugify(from_display)
    to_slug = args.slug or slugify(to_display)
    from_upper, to_upper = from_slug.upper(), to_slug.upper()

    rules = [
        # Reverse-DNS app id and similar composite identifiers first.
        (f"com.{from_slug}.app", f"com.{to_slug}.app"),
        # Display name, in both plain and legacy "Brand (Product)" shapes.
        (from_display, to_display),
        # Slug and UPPER forms (env vars, package names, file names, model ids).
        (from_slug, to_slug),
        (from_upper, to_upper),
    ]
    # Drop no-op rules and collapse duplicates, keeping order.
    seen, out = set(), []
    for old, new in rules:
        if old and old != new and old not in seen:
            seen.add(old)
            out.append((old, new))
    return out


def iter_files():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            path = pathlib.Path(dirpath) / name
            rel = path.relative_to(ROOT).as_posix()
            if rel in SKIP_FILES:
                continue
            if path.suffix.lower() in BINARY_EXT:
                continue
            yield path, rel


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--from", dest="from_name", required=True, metavar="NAME")
    parser.add_argument("--to", dest="to_name", required=True, metavar="NAME")
    parser.add_argument("--slug", default=None)
    parser.add_argument("--from-slug", default=None)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    if args.from_name == args.to_name:
        print("--from and --to are the same, nothing to do.")
        return 1

    rules = build_rules(args)
    print("Replacements:")
    for old, new in rules:
        print(f"  {old}  ->  {new}")

    changed_files: list[tuple[str, int]] = []
    total_hits = 0

    for path, rel in iter_files():
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        new, hits = text, 0
        for old, rep in rules:
            hits += new.count(old)
            new = new.replace(old, rep)
        if hits:
            total_hits += hits
            changed_files.append((rel, hits))
            if not args.dry_run:
                path.write_text(new, encoding="utf-8")

    # Rename files and folders whose names carry the old slug.
    old_slug = args.from_slug or slugify(args.from_name)
    new_slug = args.slug or slugify(args.to_name)
    renamed: list[tuple[str, str]] = []
    if old_slug != new_slug:
        for path, rel in sorted(iter_files(), key=lambda p: p[1].count("/"), reverse=True):
            if old_slug in path.name:
                target = path.with_name(path.name.replace(old_slug, new_slug))
                if not target.exists():
                    renamed.append((rel, target.relative_to(ROOT).as_posix()))
                    if not args.dry_run:
                        path.rename(target)

    print(f"\n{total_hits} replacement(s) in {len(changed_files)} file(s):")
    for rel, hits in sorted(changed_files):
        print(f"  {hits:4d}  {rel}")
    if renamed:
        print(f"\nRenamed {len(renamed)} path(s):")
        for old, new in renamed:
            print(f"  {old}  ->  {new}")

    if args.dry_run:
        print("\nDry run: nothing written.")
        return 0

    # Verify nothing of the old name survived.
    leftovers = []
    for path, rel in iter_files():
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        for old, _ in rules:
            if old in text:
                leftovers.append(f"{rel} still contains {old!r}")
    for path, rel in iter_files():
        if old_slug and old_slug in path.name:
            leftovers.append(f"{rel} still has the old slug in its name")

    if leftovers:
        print("\nLeftovers found:")
        for item in leftovers:
            print("  " + item)
        return 2

    print("\nDone. No traces of the old name remain.")
    print("Next: update package.json \"name\"/\"description\" if needed, then run `npm run typecheck && npm test && npm run build`.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
