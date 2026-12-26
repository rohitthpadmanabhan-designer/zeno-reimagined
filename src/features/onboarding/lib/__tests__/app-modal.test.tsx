// @vitest-environment happy-dom
import { cleanup, render as rtlRender } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogPopup } from "@/src/shared/ui/coss/dialog";
import { Popover, PopoverPopup } from "@/src/shared/ui/coss/popover";

import { TourPopover } from "../../ui/TourPopover";
import { APP_MODAL_SELECTOR, isAppModalOpen } from "../app-modal";

afterEach(cleanup);

/** Mounts a component into happy-dom document.body so portals render. */
const mount = (node: ReactNode) => {
  rtlRender(node);
  return document.body;
};

describe("APP_MODAL_SELECTOR", () => {
  it("matches an open modal dialog and not popovers or the tour card", () => {
    expect(APP_MODAL_SELECTOR).toBe(
      '[role="dialog"][data-open]:not([data-slot="popover-popup"]):not([aria-modal="false"])'
    );
  });

  it("matches an app dialog as Base UI opens it, and not once closed", () => {
    const openRoot = mount(
      <Dialog open={true}>
        <DialogPopup>Full screen</DialogPopup>
      </Dialog>
    );
    expect(openRoot.querySelectorAll(APP_MODAL_SELECTOR)).toHaveLength(1);
    cleanup();

    const closedRoot = mount(
      <Dialog open={false}>
        <DialogPopup>Full screen</DialogPopup>
      </Dialog>
    );
    expect(closedRoot.querySelectorAll(APP_MODAL_SELECTOR)).toHaveLength(0);
  });

  it("does not match the tour's own card", () => {
    const root = mount(
      createElement(TourPopover, {
        visible: true,
        placement: { x: 0, y: 0, side: null, arrowOffset: 0 },
        wide: false,
        docked: false,
        title: "Step",
        body: "Text",
        stepNumber: 1,
        stepCount: 2,
        awaitingAction: false,
        status: null,
        notice: null,
        ctaLabel: "Next",
        showBack: false,
        showSkipStep: false,
        onNext: () => {},
        onSkipStep: () => {},
        onBack: () => {},
        onShowGuide: () => {},
        onClose: () => {},
      })
    );
    expect(
      root.querySelector('[role="dialog"]')?.getAttribute("aria-modal")
    ).toBe("false");
    expect(root.querySelectorAll(APP_MODAL_SELECTOR)).toHaveLength(0);
  });

  it("does not match a popover the page opens (the basemap picker)", () => {
    const root = mount(
      <Popover open>
        <PopoverPopup>Basemap Style</PopoverPopup>
      </Popover>
    );
    expect(
      root.querySelector('[role="dialog"]')?.hasAttribute("data-open")
    ).toBe(true);
    expect(root.querySelectorAll(APP_MODAL_SELECTOR)).toHaveLength(0);
  });
});

describe("isAppModalOpen", () => {
  it("asks the page for the selector", () => {
    const querySelector = vi.fn((selector: string) =>
      selector === APP_MODAL_SELECTOR ? ({} as Element) : null
    );
    expect(isAppModalOpen({ querySelector })).toBe(true);
    expect(isAppModalOpen({ querySelector: () => null })).toBe(false);
  });
});
