#!/Users/bakerkong/.pyenv/versions/3.11.9/bin/python3
"""Generate tokens.css from M3 seed color #0044A0."""

import sys
sys.path.insert(0, '/Users/bakerkong/.pyenv/versions/3.11.9/lib/python3.11/site-packages')

from material_color_utilities import *

theme = theme_from_color("#0044A0")
d = theme.dict()
light = d["schemes"]["light"]
dark = d["schemes"]["dark"]

lines = []

lines.append("/* =============================================")
lines.append("   HubTab Design Tokens — M3 from seed #0044A0")
lines.append("   ============================================= */")
lines.append("")

# Tier 1: Tonal palettes
lines.append("/* ── Tier 1: Primitive tonal palettes ── */")
lines.append(":root {")
for pname in ["primary", "secondary", "tertiary", "neutral", "neutral_variant", "error"]:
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

ordered = [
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

for key in ordered:
    if key in light:
        lines.append(f"  --md-sys-color-{key}: {light[key]};")

lines.append("}")
lines.append("")

# Tier 2: Dark scheme
lines.append("/* ── Tier 2: Dark scheme ── */")
lines.append("[data-theme=\"dark\"] {")
for key in ordered:
    if key in dark:
        lines.append(f"  --md-sys-color-{key}: {dark[key]};")
lines.append("}")
lines.append("")

lines.append("@media (prefers-color-scheme: dark) {")
lines.append("  :root:not([data-theme=\"light\"]) {")
for key in ordered:
    if key in dark:
        lines.append(f"    --md-sys-color-{key}: {dark[key]};")
lines.append("  }")
lines.append("}")
lines.append("")

# Tier 3: Type, spacing, radius, elevation
lines.append("/* ── Tier 3: Type scale, spacing, radius, elevation ── */")
lines.append(":root {")

type_scale = [
    ("display-large", "57px", "400", "1.12", "-0.25px"),
    ("display-medium", "45px", "400", "1.16", "0px"),
    ("display-small", "36px", "400", "1.22", "0px"),
    ("headline-large", "32px", "400", "1.25", "0px"),
    ("headline-medium", "28px", "400", "1.29", "0px"),
    ("headline-small", "24px", "400", "1.33", "0px"),
    ("title-large", "22px", "500", "1.27", "0px"),
    ("title-medium", "16px", "500", "1.5", "0.15px"),
    ("title-small", "14px", "500", "1.43", "0.1px"),
    ("label-large", "14px", "500", "1.43", "0.1px"),
    ("label-medium", "12px", "500", "1.33", "0.5px"),
    ("label-small", "11px", "500", "1.45", "0.5px"),
    ("body-large", "16px", "400", "1.5", "0.5px"),
    ("body-medium", "14px", "400", "1.43", "0.25px"),
    ("body-small", "12px", "400", "1.33", "0.4px"),
]
for name, size, weight, lh, ls in type_scale:
    lines.append(f"  --md-sys-typescale-{name}-size: {size};")
    lines.append(f"  --md-sys-typescale-{name}-weight: {weight};")
    lines.append(f"  --md-sys-typescale-{name}-line-height: {lh};")
    lines.append(f"  --md-sys-typescale-{name}-letter-spacing: {ls};")

lines.append("")
spacing = [("1","4px"),("2","8px"),("3","12px"),("4","16px"),("5","20px"),("6","24px"),("8","32px"),("12","48px"),("16","64px")]
for n, v in spacing:
    lines.append(f"  --md-sys-spacing-{n}: {v};")

lines.append("")
radius = [("xs","4px"),("sm","8px"),("md","12px"),("lg","16px"),("xl","24px"),("full","9999px")]
for n, v in radius:
    lines.append(f"  --md-sys-radius-{n}: {v};")

lines.append("")
elev = [
    ("0","none"),
    ("1","0 1px 2px 0 rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)"),
    ("2","0 1px 2px 0 rgba(0,0,0,0.3), 0 2px 6px 2px rgba(0,0,0,0.15)"),
    ("3","0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px 0 rgba(0,0,0,0.3)"),
    ("4","0 6px 10px 4px rgba(0,0,0,0.15), 0 2px 3px 0 rgba(0,0,0,0.3)"),
    ("5","0 8px 12px 6px rgba(0,0,0,0.15), 0 4px 4px 0 rgba(0,0,0,0.3)"),
]
for n, v in elev:
    lines.append(f"  --md-sys-elevation-level-{n}: {v};")

lines.append("}")

print("\n".join(lines))
