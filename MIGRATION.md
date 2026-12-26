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
- `src/features/front-door/ui/{CompleteProfileMenuItem,WelcomeHeader,ProfileIncompleteDot,TermsConsentLabel,PrivacyTip,WelcomePageShell,WelcomePage,WelcomeConsent,ProfileNudgeBanner,ProfileCardOptIns,ProfileCardOptionFields,ProfilePromptCard}.tsx`
- `src/features/analysis/ui/ViewAnalysisNudge.tsx`
- `src/features/locale-switcher/ui/LocaleSwitcher.tsx`
- `src/features/area-upload/ui/{AreaUploadDialog,AreaUploadDropzone}.tsx`
- `src/features/imagery/ui/{ImageryZoomPill,EditCapturePopover,ImageryStatusLabel,ImageryFilterPopover,PlanetMonthPopover}.tsx`
- `src/features/insights-history/ui/{curated-insights-list,insight-card-parts,insights-panel}.tsx`
- `src/features/ghg-flux-tree/ui/{GhgFluxMeasurePill,GhgFluxTreeBody,GhgFluxTreeChart}.tsx`
- `src/features/net-flux/ui/{NetFluxChartBody,NetFluxLegend,NetFluxToolbar}.tsx`
- `src/features/onboarding/ui/{StepStatusBar,tour-content,TourPopover,TourOverlay,tours/first-run-tour}.tsx`
- `app/components/{PinnedPrompt,SamplePrompts,AnalysisCard,ImageryCard,AnalyseNudge,RequirementHint,AreaThumbnail,UserAoiThumbnail,ConversationHistoryList,InsightCaption,Reasoning,ChatNudge,BlogSourceIcon,BlogArticleCard,BlogCitationsList,BlogCitation}.tsx`
- `app/components/ui/AreaTooltip.tsx`, `app/components/map/layers/GeoJsonLayers.tsx`
- `app/{not-found,maintenance/page,unauthorized/page}.tsx`
- `src/features/alert-subscribers/ui/*` (all 5 files, incl. `NewSubscriptionsChart` off `@chakra-ui/charts`)
- `src/features/manage-users/ui/*` (all 10 files)
- `src/features/ai-accuracy-scorecards/ui/*` (all 10 files)
- `src/features/evals/ui/*` (all 15 files)
- `src/features/trace-analytics/ui/*` (all 28 UI files + 2 test files)

---

## Remaining Legacy Dependencies

- `@chakra-ui/react`: `^3.31.0` (`src/features/dashboards/*`, remaining `app/` route pages, `src/shared/ui/theme/*`, `app/components/providers/index.tsx`)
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
- Checkpoint 5 (`d952640` — WidgetMessage, TableWidget, ChartWidget, AnalysisParameters):
  - `pnpm typecheck` PASS
  - `WidgetMessage.print.test.tsx`, `TableWidget.test.ts`, `InsightWorkspace.test.tsx`, `InsightWorkspace.i18n.test.tsx` PASS (6/6 files, 46/46 tests)
- Checkpoint 6 (`745274c` — Feature slices: `analysis`, `locale-switcher`, `area-upload`, `imagery`, `insights-history`, `ghg-flux-tree`, `net-flux`, `onboarding`, `front-door`, plus `app/components/`):
  - `pnpm typecheck` PASS
  - `analysis` + `locale-switcher` + `area-upload`: PASS (16/16 files, 168/168 tests)
  - `insights-history` + `net-flux` + `imagery` + `ghg-flux-tree`: PASS
  - `onboarding`: PASS (17/17 files, 302/302 tests)
  - `front-door`: PASS (15/15 files, 136/136 tests)
  - `PinnedPrompt`, `AnalysisCard`, `ImageryCard`, `ConversationHistoryList`, `UserAoiThumbnail`, `AreaDetailsCard`: PASS (6/6 files, 29/29 tests)
- Checkpoint 7 (`9e89804` — `(home)`, `amazonia`, `carousel`, `DatePicker`, `ContextMenu`):
  - `pnpm typecheck` PASS
  - `pnpm test:arch` PASS (7/7 files, 71/71 tests)
  - `pnpm test src/app/__tests__/prerender.test.tsx` PASS (1/1 file, 2/2 tests)
- Checkpoint 8 (`alert-subscribers`, `manage-users`, `ai-accuracy-scorecards`, `evals`, `trace-analytics`):
  - `pnpm typecheck` PASS
  - `pnpm test src/features/alert-subscribers/`: PASS (7/7 files, 88/88 tests)
  - `pnpm test src/features/manage-users/`: PASS
  - `pnpm test src/features/ai-accuracy-scorecards/`: PASS
  - `pnpm test src/features/evals/`: PASS (9/9 files, 69/69 tests)
  - `pnpm test src/features/trace-analytics/`: PASS (24/24 files, 148/148 tests)
  - `pnpm test src/features/dashboards/`: PASS (70/70 files, 916/916 tests)
  - `rg -l "@chakra-ui|@ark-ui" src/features/dashboards/`: 0 files
- Checkpoint 10 (`c90d440`) & Checkpoint 11 (Step 14 — Legacy provider & dependency removal):
  - `pnpm format:check`: PASS
  - `pnpm lint`: PASS
  - `pnpm typecheck`: PASS
  - `pnpm test:arch`: PASS
  - `pnpm test`: PASS (381/382 passed on full sweep; `ChatMessages.greeting.test.tsx` passed on re-run; 0 Chakra/Ark failures)
  - `pnpm build`: PASS (client + SSR + prerendered `/` and `/amazonia`)
  - `rg -l "@chakra-ui|@ark-ui" app/ src/ package.json`: 0 files

---

## Blockers

- None. (`ChatPanelHeader.test.tsx` and `InsightCaption.test.tsx` resolved by adding `role="tooltip"` to `TooltipPopup` in `src/shared/ui/tooltip.tsx` and triggering keyboard focus in tests.)
- Browser verification in live app was not run in this headless VM (no Mapbox/API credentials); verified via SSR prerender, happy-dom component/integration tests, and production `pnpm build`.

---

## Git Checkpoints

- `c867179` — Baseline (`develop`)
- `a0c3b12` — Checkpoint 1: Foundation, Coss UI primitives, shared UI, shell navigation, map/legend primitives & utility routes
- `421f8b4` — Checkpoint 2: Map, MapAreaControls, CookiePreferencesDrawer, ThreadShareDialog, WhatsNewModal
- `cf01e9f` — Checkpoint 3: Legend components, LayerInfoButton, AreasPanel, CatalogPanel & DatasetInfoModal
- `5afd7a2` — Checkpoint 4: Chat shell layouts, ChatInput, ChatMessages, MessageBubble, Voice, InsightWorkspace & ProvenanceDrawer
- `d952640` — Checkpoint 5: WidgetMessage, TableWidget, ChartWidget (removed `@chakra-ui/charts` usage) & AnalysisParameters
- `745274c` — Checkpoint 6: Feature slices (`analysis`, `locale-switcher`, `area-upload`, `imagery`, `insights-history`, `ghg-flux-tree`, `net-flux`, `onboarding`, `front-door`) & `app/components/`
- `9e89804` — Checkpoint 7: `src/shared/ui/{carousel,DatePicker}.tsx`, `app/components/ContextMenu.tsx`, `app/(home)/sections/*`, `app/amazonia/sections/*`
- `3170321` — Checkpoint 8: `src/features/{alert-subscribers,manage-users,ai-accuracy-scorecards,evals,trace-analytics}/ui/*`
- `0550521` — Checkpoint 9: `src/features/dashboards/ui/*` & `src/features/dashboards/ui/__tests__/*`
- `c90d440` — Checkpoint 10: Remaining `app/` routes (`dashboard`, `trace-analytics`, `evals`, `dashboards/[id]`, `auth/callback`, `chart-debug`, `onboarding-debug`, `UserAoisBoundary`), `app-modal.ts`, and all remaining `__tests__/` files
- Checkpoint 11 — Step 14: Removed `ChakraProvider` (`app/components/providers/index.tsx`), `src/shared/ui/theme/{index,globalCss}.tsx`, inlined `ChartColors.tsx` palette, and uninstalled `@chakra-ui/react`, `@chakra-ui/charts`, and `@ark-ui/react`

---

## Next Actionable Task

- Migration complete on branch `coss-migration`. Ready for human review / visual QA.
