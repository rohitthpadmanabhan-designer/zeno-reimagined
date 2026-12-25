# Coss UI Migration Tracker

## Source Baseline

- **Source branch**: `develop`
- **Baseline commit SHA**: `c867179` (`Merge pull request #905 from wri/chore/backmerge-main-into-develop-gfw-cog`)
- **Migration branch**: `coss-migration`
- **Target design system**: Coss UI (`@base-ui/react` + Tailwind CSS v4) — see [DESIGN.md](DESIGN.md)
- **Visual quality benchmark**: Felt

---

## Migration Progress

### Phase 01 — Repository Setup

- [x] Inspected remote branches and recent commits (`develop` @ `c867179`)
- [x] Created `coss-migration` branch from `develop`
- [x] Verified baseline `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test:arch` (7/7 files, 71/71 tests)

### Phase 02 — Foundation

- [x] Installed `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`
- [x] Configured `vite.config.ts` with `@tailwindcss/vite`
- [x] Created `components.json` pointing to `@coss` registry and `src/shared/ui/coss/`
- [x] Created `src/shared/lib/cn/` (`cn` utility) and `src/shared/lib/hooks/use-copy-to-clipboard.ts`
- [x] Created `src/app/styles.css` with Coss UI semantic tokens + preserved Zeno brand palette, fonts (`IBM Plex Sans`, `IBM Plex Mono`), and keyframes
- [x] Installed 39 official Coss UI source primitives in `src/shared/ui/coss/`:
      `accordion`, `alert`, `alert-dialog`, `avatar`, `badge`, `button`, `card`, `checkbox`, `collapsible`, `dialog`, `drawer`, `empty`, `field`, `fieldset`, `form`, `input`, `input-group`, `label`, `menu`, `popover`, `progress`, `radio-group`, `scroll-area`, `segmented-control`, `select`, `separator`, `sheet`, `skeleton`, `slider`, `spinner`, `switch`, `table`, `tabs`, `textarea`, `toast`, `toggle`, `toggle-group`, `tooltip`, `toolbar`
- [x] Created `DESIGN.md`, updated `AGENTS.md`

### Migration Sequence Status

| Step | Scope                                  | Status                   | Notes                                                                                                                                                                                                                                       |
| ---- | -------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Shared primitives (`src/shared/ui/*`)  | In progress (28/32 done) | Remaining: `carousel`, `DatePicker`, `LayerInfoButton`, `theme/index.tsx`                                                                                                                                                                   |
| 2    | Buttons, badges and typography         | In progress              | `ViewOnlyBadge`, `ParamChip`, `ContextButton`, `ContextTag`, `TopicPills`, `PanelList` migrated                                                                                                                                             |
| 3    | Layout components                      | In progress              | `SettingsShell`, `ScrollableTableWrapper`, `BottomSheet` migrated                                                                                                                                                                           |
| 4    | Inputs and form controls               | In progress              | `PanelSearchInput`, `FilterSelect`, `OpacityControl`, `EntityCard` switch migrated                                                                                                                                                          |
| 5    | Application shell and navigation       | In progress              | `PageHeader`, `MenuSideBar`, `GlobalHeader`, `SystemBanner`, `BackToMapLink`, `SettingsShell`, `AvailablePromptsCard`, `PromptQuotaMeter`, `PreviewInfoPanel`, `PreviewSupportLinks`, `DisclaimerPanel`, `CompleteProfileMenuItem` migrated |
| 6    | Map workspace and spatial toolbar      | Pending                  |                                                                                                                                                                                                                                             |
| 7    | Layer panel and inspector              | Pending                  |                                                                                                                                                                                                                                             |
| 8    | Menus, dialogs and overlays            | In progress              | `Toaster`, `Tooltip`, `Pill`, `DownloadMenu`, `AreaCardMenu`, `ConversationAreaActionsMenu`, `UserAoiActionsMenu`, `ThreadActionsMenu`, `ThreadRenameDialog`, `ThreadDeleteDialog`, `CookieBanner`, `CopySelectionTooltip` migrated         |
| 9    | Dataset discovery                      | Pending                  |                                                                                                                                                                                                                                             |
| 10   | Agent composer and conversation        | Pending                  |                                                                                                                                                                                                                                             |
| 11   | Dashboards                             | Pending                  |                                                                                                                                                                                                                                             |
| 12   | Docs and reporting                     | Pending                  |                                                                                                                                                                                                                                             |
| 13   | Remaining components                   | In progress              | `app/not-found.tsx`, `app/maintenance/page.tsx`, `app/unauthorized/page.tsx` migrated                                                                                                                                                       |
| 14   | Legacy provider and dependency removal | Pending                  |                                                                                                                                                                                                                                             |

---

## Completed Components

### Foundation

- `src/shared/lib/cn/cn.ts`
- `src/shared/lib/hooks/use-copy-to-clipboard.ts`
- `src/shared/lib/hooks/use-media-query.ts`
- `src/shared/ui/coss/*` (39 official Coss UI source components)
- `src/app/styles.css`

### Shared Primitives (`src/shared/ui/*`)

- `ViewOnlyBadge.tsx`, `Swatch.tsx`, `ScrollableTableWrapper.tsx`, `VisualizationDisclaimer.tsx`, `ChartCardSkeleton.tsx`, `tooltip.tsx`, `toaster.tsx`, `ParamChip.tsx`, `ChatDisclaimer.tsx`, `InfoTooltip.tsx`, `FluxChartInfo.tsx`, `FluxTooltip.tsx`, `MeasurePill.tsx`, `LgmsClassInfo.tsx`, `Pill.tsx`, `InfoCard.tsx`, `ContextButton.tsx`, `ContextTag.tsx`, `PanelSearchInput.tsx`, `TopicPills.tsx`, `ChatStatusInfo.tsx`, `LayerInfoButton.tsx`, `entity-card/{InfoButton,EntityCard}.tsx`, `panel-list/PanelList.tsx`, `catalog-card/CatalogCard.tsx`, `legend-primitives/{ColorBar,OpacityControl}.tsx`, `data-table/{EmptyState,ListStatusBar,SortHeader,TablePager,FilterSelect}.tsx`, `WidgetErrorBoundary.tsx`, `BottomSheet.tsx`, `CopySelectionTooltip.tsx`, `DownloadMenu.tsx`, `AreaCardMenu.tsx`

### Shell, Navigation, Menus, Map, Legend & Panels

- `app/components/{PageHeader,MenuSideBar,GlobalHeader,SettingsShell,SystemBanner,BackToMapLink,AvailablePromptsCard,PromptQuotaMeter,PreviewInfoPanel,PreviewSupportLinks,DisclaimerPanel,CookieBanner}.tsx`
- `app/components/{CookiePreferencesDrawer,ThreadShareDialog,WhatsNewModal,MapAreaControls,Map}.tsx`
- `app/components/{ConversationAreaActionsMenu,UserAoiActionsMenu,ThreadActionsMenu,ThreadRenameDialog,ThreadDeleteDialog}.tsx`
- `app/components/{AreaActionBar,AreaCard,AreaLists,AreaSearchResults,BoundariesList,AreasPanel,CatalogPanel,DatasetRow,DatasetInfoModal}.tsx`
- `app/components/{ChatInput,ChatMessages,MessageBubble,InsightWorkspace,InsightProvenanceDrawer,WidgetMessage}.tsx`
- `app/components/widgets/{AnalysisParameters,TableWidget,ChartWidget}.tsx`
- `app/components/voice/{VoiceListeningPanel,VoiceErrorPanel,VoiceLanguageMenu,ShortlistLanguagePicker}.tsx`
- `app/{sidebar,ChatPanel,ChatPanelHeader,ChatHistoryView,ChatPanelDisclaimer,PromptQuotaNotice,ChatPanelCompact,ChatPanelFullSize}.tsx`
- `app/app/(chat)/layout.tsx`, `app/app/classic/layout.tsx`
- `app/components/map/{ScaleBar,BasemapSelector,AoiActionsMenu,ImageryZoomHint}.tsx`
- `app/components/legend/{LegendCategorical,LegendDivergent,LegendSequential,LegendSymbolList,ImageryInfoDialog,LegendInfoButton,LayerEntry,ImageryLegendEntry,Legend,useLegendHook}.tsx`
- `src/features/front-door/ui/CompleteProfileMenuItem.tsx`
- `app/{not-found,maintenance/page,unauthorized/page}.tsx`

---

## Remaining Legacy Dependencies

- `@chakra-ui/react`: `^3.31.0` (~324 files remaining)
- `@chakra-ui/charts`: `^3.22.0` (0 consumers remaining — ready for removal in Step 14)
- `@ark-ui/react`: `^5.18.3`
- Astryx: `0` references found in `app/` or `src/`

---

## Verification Results

- Baseline (`c867179`): `pnpm typecheck` PASS, `pnpm test:arch` PASS (7/7 files, 71/71 tests)
- Checkpoint 1 (`a0c3b12` — Foundation + Shared UI + Shell + Map/Legend primitives + Utility Routes):
  - `pnpm prettier --write`, `pnpm typecheck`, `pnpm lint`, `pnpm test:arch`, `pnpm build` (including SSR prerender) PASS
  - Targeted tests PASS: `FluxTooltip.test.tsx`, `TopicPills.test.ts`, `EntityCard.test.tsx`, `prerender.test.tsx`, `PromptQuotaMeter.test.tsx`, `DisclaimerPanel.test.tsx`, `BackToMapLink.test.tsx`, `PageHeader.test.tsx`, `MenuSideBar.test.tsx`, `ConversationAreaActionsMenu.test.tsx`, `AoiActionsMenu.test.tsx`, `ImageryZoomHint.test.tsx`, `Legend.i18n.test.tsx`
- Checkpoint 2 (`421f8b4` — Map, MapAreaControls, CookiePreferencesDrawer, ThreadShareDialog, WhatsNewModal):
  - `pnpm typecheck` PASS, `WhatsNewModal.test.tsx` PASS (21/21 tests)
- Checkpoint 3 (`cf01e9f` — Legend + Areas & Data Catalog Panels):
  - `pnpm typecheck` PASS
  - `app/components/legend/__tests__/` PASS (11/11 files, 75/75 tests)
  - `AreaLists`, `AreaSearchResults`, `CatalogPanel.search`, `CatalogPanel.supporting-layers`, `AreaActionBar`, `DatasetInfoModal`, `BoundariesList` PASS (7/7 files, 79/79 tests)
- Checkpoint 4 (`5afd7a2` — Chat Shell, Layouts, ChatInput, ChatMessages, MessageBubble, Voice, InsightWorkspace, ProvenanceDrawer):
  - `pnpm typecheck` PASS
  - `InsightWorkspace.test.tsx`, `InsightWorkspace.i18n.test.tsx` PASS (2/2 files, 12/12 tests)
- Checkpoint 5 (WidgetMessage, TableWidget, ChartWidget, AnalysisParameters):
  - `pnpm typecheck` PASS
  - `WidgetMessage.print.test.tsx`, `TableWidget.test.ts`, `InsightWorkspace.test.tsx`, `InsightWorkspace.i18n.test.tsx` PASS (6/6 files, 46/46 tests)

---

## Blockers

- None currently. (Note: `ChatPanelHeader.test.tsx` and `InsightCaption.test.tsx` tooltip hover tests need Base UI `Tooltip` test event investigation in happy-dom.)

---

## Git Checkpoints

- `c867179` — Baseline (`develop`)
- `a0c3b12` — Checkpoint 1: Foundation, Coss UI primitives, shared UI, shell navigation, map/legend primitives & utility routes
- `421f8b4` — Checkpoint 2: Map, MapAreaControls, CookiePreferencesDrawer, ThreadShareDialog, WhatsNewModal
- `cf01e9f` — Checkpoint 3: Legend components, LayerInfoButton, AreasPanel, CatalogPanel & DatasetInfoModal
- `5afd7a2` — Checkpoint 4: Chat shell layouts, ChatInput, ChatMessages, MessageBubble, Voice, InsightWorkspace & ProvenanceDrawer
- Checkpoint 5 — WidgetMessage, TableWidget, ChartWidget (removed `@chakra-ui/charts` usage) & AnalysisParameters

---

## Next Actionable Task

1. Migrate `src/features/*` slices (`front-door`, `onboarding`, `analysis`, `area-upload`, `imagery`, `insights-history`, `locale-switcher`, `dashboards`, `alert-subscribers`, `manage-users`, `evals`, `trace-analytics`, `ai-accuracy-scorecards`, `ghg-flux-tree`, `net-flux`).
2. Migrate remaining `app/components/` and `app/` pages, then execute Step 14 (remove `ChakraProvider`, legacy theme, and `@chakra-ui/*` / `@ark-ui/react` dependencies).
