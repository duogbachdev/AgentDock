// @vitest-environment jsdom
import { render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { desktop } from "../../lib/desktop";
import { tabViews } from "../../terminal/tabs-store";
import { pane, tab } from "../attention-list-fixtures";
import { SessionSearchButton, SessionSwitcher } from "./session-switcher";

const oldDesktop = desktop.peek();
const first = tab(4, "C:\\Đồ án\\Portal", {
  panes: [pane(4), pane(7, { agent: "codex", attention: "requested" })],
});
const second = tab(6, "D:\\Api\\Portal", {
  panes: [pane(9, { agent: "codex", phase: "working" })],
});
const focus = vi.fn(() => true);
const host = document.createElement("div");
const field = () => host.querySelector<HTMLInputElement>("input[type=search]")!;
const key = (value: string) =>
  act(() => {
    field().dispatchEvent(new KeyboardEvent("keydown", { key: value, bubbles: true }));
  });
function filter(text: string) {
  act(() => {
    field().value = text;
    field().dispatchEvent(new Event("input", { bubbles: true }));
  });
}
function open() {
  act(() => {
    host.querySelector<HTMLButtonElement>(".ad-session-trigger button")!.click();
  });
}
beforeEach(() => {
  // jsdom does not implement the native dialog methods.
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true;
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = false;
      },
    },
  });
  document.body.append(host);
  desktop.value = { ...oldDesktop, win: true, language: "vi" };
  tabViews.value = [first, second];
  act(() => {
    render(
      <>
        <SessionSearchButton />
        <SessionSwitcher focus={focus} />
      </>,
      host,
    );
  });
});
afterEach(() => {
  if (field()) key("Escape");
  act(() => {
    render(null, host);
  });
  host.remove();
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  focus.mockClear();
  desktop.value = oldDesktop;
  tabViews.value = [];
});

it("matches accent-free terms and both Windows separators, then switches to the exact pane after a reorder", () => {
  open();
  filter("C:/do an CODEX");
  expect(host.querySelectorAll("[role=option]")).toHaveLength(1);
  act(() => {
    tabViews.value = [second, first];
  });
  key("Enter");
  expect(focus).toHaveBeenCalledWith(1, 7);
  expect(field()).toBeNull();
});
it("never redirects an explicit selection when a split disappears", () => {
  open();
  key("ArrowDown");
  act(() => {
    tabViews.value = [second];
  });
  key("Enter");
  expect(focus).not.toHaveBeenCalled();
  key("ArrowUp");
  key("Enter");
  expect(focus).toHaveBeenCalledWith(0, 9);
});
it("filters attention, handles empty matches, and cancels without jumping", () => {
  open();
  act(() => {
    host.querySelector<HTMLInputElement>("input[type=checkbox]")!.click();
  });
  expect(host.querySelectorAll("[role=option]")).toHaveLength(1);
  filter("missing");
  key("Enter");
  expect(host.textContent).toContain("Không có terminal");
  key("Escape");
  expect(focus).not.toHaveBeenCalled();
  expect(field()).toBeNull();
});
it("supports a click on a shell without an agent or project", () => {
  act(() => {
    tabViews.value = [tab(1, null, { panes: [pane(30, { agent: null, phase: "unknown" })] })];
  });
  open();
  act(() => {
    host.querySelector<HTMLButtonElement>("[role=option]")!.click();
  });
  expect(focus).toHaveBeenCalledWith(0, 30);
});
it("hides the toolbar button when empty or outside Windows", () => {
  act(() => {
    tabViews.value = [];
  });
  expect(host.querySelector("button")).toBeNull();
  act(() => {
    desktop.value = { ...oldDesktop, win: false };
    tabViews.value = [first];
  });
  expect(host.querySelector("button")).toBeNull();
});
