#!/Users/bakerkong/.pyenv/versions/3.11.9/bin/python3
"""Generate tokens.css from a Material 3 seed color.

Usage:
  python _gen_tokens.py <seed_hex> [-o outfile] [-n label]

Examples:
  python _gen_tokens.py "#0044A0"
  python _gen_tokens.py "#0044A0" -o tokens.css
  python _gen_tokens.py "#1B6CE0" -o variants/blue/tokens.css -n Blue
"""

import argparse
import re
import sys

# Auto-detect site-packages from the interpreter
py_ver = f"python{sys.version_info.major}.{sys.version_info.minor}"
base = sys.executable.split("/bin/")[0]
site_packages = f"{base}/lib/{py_ver}/site-packages"
sys.path.insert(0, site_packages)

from material_color_utilities import theme_from_color

# ── Constants ──

PALETTE_NAMES = ["primary", "secondary", "tertiary", "neutral", "neutral_variant", "error"]

SEMANTIC_ORDER = [
    "background", "surface", "surface_dim", "surface_bright",
    "surface_container_lowest", "surface_container_low",
    "surface_container", "surface_container_high", "surface_container_highest",
    "surface_tint", "surface_variant",
    "inverse_surface", "inverse_primary", "inverse_on_surface",
    "primary", "on_primary", "primary_container", "on_primary_container",
    "primary_fixed", "primary_fixed_dim", "on_primary_fixed", "on_primary_fixed_variant",
    "secondary", "on_secondary", "secondary_container", "on_secondary_container",
    "secondary_fixed", "secondary_fixed_dim", "on_secondary_fixed", "on_secondary_fixed_variant",
    "tertiary", "on_tertiary", "tertiary_container", "on_tertiary_container",
    "tertiary_fixed", "tertiary_fixed_dim", "on_tertiary_fixed", "on_tertiary_fixed_variant",
    "error", "on_error", "error_container", "on_error_container",
    "on_surface", "on_surface_variant",
    "outline", "outline_variant",
    "shadow", "scrim",
]

TYPE_SCALE = [
    ("display-large",  "57px", "400", "1.12", "-0.25px"),
    ("display-medium", "45px", "400", "1.16", "0px"),
    ("display-small",  "36px", "400", "1.22", "0px"),
    ("headline-large", "32px", "400", "1.25", "0px"),
    ("headline-medium","28px", "400", "1.29", "0px"),
    ("headline-small", "24px", "400", "1.33", "0px"),
    ("title-large",    "22px", "500", "1.27", "0px"),
    ("title-medium",   "16px", "500", "1.5",  "0.15px"),
    ("title-small",    "14px", "500", "1.43", "0.1px"),
    ("label-large",    "14px", "500", "1.43", "0.1px"),
    ("label-medium",   "12px", "500", "1.33", "0.5px"),
    ("label-small",    "11px", "500", "1.45", "0.5px"),
    ("body-large",     "16px", "400", "1.5",  "0.5px"),
    ("body-medium",    "14px", "400", "1.43", "0.25px"),
    ("body-small",     "12px", "400", "1.33", "0.4px"),
]

SPACING = [
    ("1","4px"), ("2","8px"), ("3","12px"), ("4","16px"), ("5","20px"),
    ("6","24px"), ("8","32px"), ("12","48px"), ("16","64px"),
]

RADIUS = [
    ("xs","4px"), ("sm","8px"), ("md","12px"), ("lg","16px"),
    ("xl","24px"), ("full","9999px"),
]

ELEVATION = [
    ("0","none"),
    ("1","0 1px 2px 0 rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)"),
    ("2","0 1px 2px 0 rgba(0,0,0,0.3), 0 2px 6px 2px rgba(0,0,0,0.15)"),
    ("3","0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px 0 rgba(0,0,0,0.3)"),
    ("4","0 6px 10px 4px rgba(0,0,0,0.15), 0 2px 3px 0 rgba(0,0,0,0.3)"),
    ("5","0 8px 12px 6px rgba(0,0,0,0.15), 0 4px 4px 0 rgba(0,0,0,0.3)"),
]


def normalize_hex(hex_str: str) -> str:
    """Normalize a hex string to uppercase #RRGGBB format."""
    h = hex_str.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if not re.fullmatch(r"[0-9A-Fa-f]{6}", h):
        raise ValueError(f"Invalid hex color: {hex_str}")
    return f"#{h.upper()}"


def generate(seed_hex: str, label: str | None = None) -> str:
    """Generate tokens.css content from a seed color."""
    seed = normalize_hex(seed_hex)
    name = label or seed
    theme = theme_from_color(seed)
    d = theme.dict()
    light = d["schemes"]["light"]
    dark = d["schemes"]["dark"]

    lines = []
    lines.append("/* =============================================")
    lines.append(f"   HubTab Design Tokens — M3 from seed {seed}" + (f" ({name})" if label else ""))
    lines.append("   ============================================= */")
    lines.append("")

    # Tier 1: Tonal palettes
    lines.append("/* ── Tier 1: Primitive tonal palettes ── */")
    lines.append(":root {")
    for pname in PALETTE_NAMES:
        key = f"{pname}_palette"
        pal = light[key]
        for t_str, hex_val in sorted(pal["tones"].items(), key=lambda x: int(x[0])):
            css_name = pname.replace("_", "-")
            lines.append(f"  --palette-{css_name}-{t_str}: {hex_val};")
    lines.append("}")
    lines.append("")

    # Tier 2: Light scheme
    lines.append("/* ── Tier 2: Light scheme ── */")
    lines.append(":root, [data-theme=\"light\"] {")
    for key in SEMANTIC_ORDER:
        if key in light:
            lines.append(f"  --md-sys-color-{key}: {light[key]};")
    lines.append("}")
    lines.append("")

    # Tier 2: Dark scheme
    lines.append("/* ── Tier 2: Dark scheme ── */")
    lines.append("[data-theme=\"dark\"] {")
    for key in SEMANTIC_ORDER:
        if key in dark:
            lines.append(f"  --md-sys-color-{key}: {dark[key]};")
    lines.append("}")
    lines.append("")

    lines.append("@media (prefers-color-scheme: dark) {")
    lines.append("  :root:not([data-theme=\"light\"]) {")
    for key in SEMANTIC_ORDER:
        if key in dark:
            lines.append(f"    --md-sys-color-{key}: {dark[key]};")
    lines.append("  }")
    lines.append("}")
    lines.append("")

    # Tier 3: Type, spacing, radius, elevation
    lines.append("/* ── Tier 3: Type scale, spacing, radius, elevation ── */")
    lines.append(":root {")
    for name, size, weight, lh, ls in TYPE_SCALE:
        lines.append(f"  --md-sys-typescale-{name}-size: {size};")
        lines.append(f"  --md-sys-typescale-{name}-weight: {weight};")
        lines.append(f"  --md-sys-typescale-{name}-line-height: {lh};")
        lines.append(f"  --md-sys-typescale-{name}-letter-spacing: {ls};")
    lines.append("")
    for n, v in SPACING:
        lines.append(f"  --md-sys-spacing-{n}: {v};")
    lines.append("")
    for n, v in RADIUS:
        lines.append(f"  --md-sys-radius-{n}: {v};")
    lines.append("")
    for n, v in ELEVATION:
        lines.append(f"  --md-sys-elevation-level-{n}: {v};")
    lines.append("}")

    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(
        description="Generate tokens.css from a Material 3 seed color."
    )
    parser.add_argument("seed", nargs="?", default=None, help="Seed hex color (e.g. #0044A0)")
    parser.add_argument("-o", "--output", default=None, help="Output file (default: stdout)")
    parser.add_argument("-n", "--name", default=None, help="Label for the comment header")
    parser.add_argument("--list-schemes", action="store_true", help="List available scheme keys and exit")

    args = parser.parse_args()

    if args.list_schemes:
        theme = theme_from_color("#0044A0")
        d = theme.dict()
        print("Available schemes:", list(d["schemes"].keys()))
        print("Light keys:", sorted(k for k in d["schemes"]["light"] if not k.endswith("_palette") and k not in ("is_dark", "contrast_level", "source_color_hct", "variant")))
        return

    if not args.seed:
        parser.print_help()
        sys.exit(1)

    try:
        normalize_hex(args.seed)
    except ValueError as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

    try:
        content = generate(args.seed, args.name)
    except Exception as e:
        print(f"Error generating tokens: {e}", file=sys.stderr)
        sys.exit(1)

    if args.output:
        with open(args.output, "w") as f:
            f.write(content)
        print(f"Wrote {args.output}")
    else:
        print(content, end="")


if __name__ == "__main__":
    main()
