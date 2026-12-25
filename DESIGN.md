# DESIGN.md — Global Nature Watch (Zeno) Design System

## Target Design System

**Coss UI** (`https://coss.com/ui`, `https://ds.gallery/coss-ui`) is the **sole target design system** for Global Nature Watch (Zeno).

- **Primitives**: `@base-ui/react`
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`, `tw-animate-css`)
- **Component Source**: Official Coss UI source components under `src/shared/ui/coss/`
- **Icons**: `@phosphor-icons/react` (application icons) and `lucide-react` (internal Coss UI primitive icons)
- **Visual Quality Benchmark**: **Felt** remains the permanent visual quality benchmark — crisp spatial overlays, restrained chrome, high-legibility typography, hairline borders, and calm, data-first hierarchy.

> Chakra UI (`@chakra-ui/react`, `@chakra-ui/charts`) and Ark UI (`@ark-ui/react`) are legacy dependencies scheduled for complete removal once all consumers are migrated. Do **not** write new Chakra/Ark UI code or CSS overrides imitating Coss on Chakra.

---

## Brand Specifications (Preserved)

All brand colors, typography, and motion tokens are centralized in [`src/app/styles.css`](src/app/styles.css) and mapped to Coss UI semantic CSS variables. No brand values were invented.

### Typography

| Token            | Value                                                   | Usage                                     |
| ---------------- | ------------------------------------------------------- | ----------------------------------------- |
| `--font-sans`    | `"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif` | Body, UI controls, labels                 |
| `--font-heading` | `"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif` | Headings, dialog/sheet titles             |
| `--font-mono`    | `"IBM Plex Mono", ui-monospace, monospace`              | Code, `<kbd>`, badges, tabular/mono pills |

### Brand Color Scales

- **Primary (`--zeno-primary-*`, `--color-brand-*`)**: `25` `#f7f9ff` · `50` `#e0e8ff` · `100` `#d7dff2` · `200` `#afbfe6` · `300` `#7898d7` · `400` `#3361c0` · `500` `#0041b1` · `600` `#0a3785` · `700` `#002c6c` · `800` `#022456` · `900` `#0e1e3c` · `950` `#000828`
- **Neutral (`--zeno-neutral-*`)**: `50/100` `#ffffff` · `200` `#f4f5f7` · `300` `#e1e2e6` · `400` `#b2b7bd` · `500` `#656e7b` · `600` `#394048` · `700` `#282d33` · `800` `#212629` · `900` `#13171a` · `950` `#02070b`
- **Secondary (`--zeno-secondary-*`)**: `50` `#fcfee7` · `100` `#f8f8d6` · `200` `#f0f4b4` · `300` `#e2ed7d` · `400` `#cad470` · `500` `#9ca25a` · `600` `#7b8044` · `700` `#5b5f3a` · `800` `#42442c` · `900` `#323625` · `950` `#242e05`
- **Mint (`--zeno-mint-*`)**: `50` `#e2fff8` → `500` `#00dca7` → `950` `#001a14`
- **Berenjena (`--zeno-berenjena-*`)**: `50` `#fbe9f7` → `500` `#895277` → `950` `#170e14`
- **Lime (`--zeno-lime-*`)**: `100` `#f7fbd9` · `400` `#e3f37f` · `700` `#8e9954`
- **Special Tokens**:
  - `--zeno-fg-link`: `#0049aa`
  - `--zeno-notification`: `#2495e0`
  - `--lcl-gradient-light`: `linear-gradient(107deg, #cce2ff 5.2%, #e0f1fa 14.44%, #f8fce4 69.9%)`

### Semantic Tokens (Coss UI)

| Coss Token                                             | Light Mapping                                                      | Usage                              |
| ------------------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------- |
| `--background` / `--foreground`                        | `--zeno-neutral-50` / `--zeno-neutral-800`                         | Page canvas & primary text         |
| `--primary` / `--primary-foreground`                   | `--zeno-primary-500` / `--zeno-primary-50`                         | Primary actions                    |
| `--secondary` / `--secondary-foreground`               | `--zeno-secondary-400` / `--zeno-secondary-800`                    | Secondary accents                  |
| `--muted` / `--muted-foreground`                       | `--zeno-neutral-200` / `--zeno-neutral-600`                        | Subtle surfaces & secondary text   |
| `--border` / `--input` / `--ring`                      | `--zeno-neutral-200` / `--zeno-neutral-300` / `--zeno-primary-500` | Hairlines, inputs, focus rings     |
| `--destructive` / `--info` / `--success` / `--warning` | Zeno status palette                                                | Alerts, badges, toasts, validation |

---

## Component Usage Guidelines

1. **Import Coss primitives from `@/src/shared/ui/coss/<component>`** — never import `@chakra-ui/*` or `@ark-ui/*` in new or migrated files.
2. **Use `cn()` from `@/src/shared/lib/cn`** for composing Tailwind classes.
3. **Preserve existing layouts and interactions**: migrate components 1:1 into Coss UI + Tailwind CSS without inventing redesigns.
4. **Accessibility**: rely on Base UI's built-in keyboard navigation, focus management, ARIA attributes, and `eslint-plugin-jsx-a11y`.
5. **Clipboard**: never call `navigator.clipboard` directly; use Coss `useCopyToClipboard` in React or `copyText` in `app/utils/exportToAI.ts`.
