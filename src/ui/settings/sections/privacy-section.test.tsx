// @vitest-environment jsdom
import { render } from "preact";
import { expect, it } from "vitest";
import { PrivacySection } from "./privacy-section";

it("explains local usage without offering an analytics switch", () => {
  const host = document.createElement("div");
  render(<PrivacySection />, host);
  expect(host.textContent).toContain("does not send usage analytics or crash reports");
  expect(host.textContent).toContain("Usage and Limits remain available");
  expect(host.querySelector("a, button")).toBeNull();
  render(null, host);
});
