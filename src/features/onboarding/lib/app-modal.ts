/**
 * An app dialog that takes the whole page (a full-screen chart, the dataset
 * information, the upload dialog) opens below the tour's layer, which would
 * dim it and catch its presses. While one is open the tour steps aside: its
 * layer hides, and comes back on the same step when the dialog closes.
 */

/**
 * An open modal dialog. Base UI's Dialog and Sheet render their content
 * with `role="dialog"` and `data-open` (and use `inert` rather than
 * `aria-modal="true"`). The tour's own card is `aria-modal="false"`, and
 * popovers set `data-slot="popover-popup"`.
 */
export const APP_MODAL_SELECTOR =
  '[role="dialog"][data-open]:not([data-slot="popover-popup"]):not([aria-modal="false"])';

/** Whether an app modal dialog is open under `root` (the document). */
export function isAppModalOpen(
  root: Pick<ParentNode, "querySelector">
): boolean {
  return root.querySelector(APP_MODAL_SELECTOR) !== null;
}
