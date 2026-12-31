import { expect, it } from "vitest";
import { signatureStatus } from "./windows-signature";

it("only reports a verified Authenticode result as valid", () => {
  expect(signatureStatus("Valid\r\n")).toBe("valid");
  expect(signatureStatus("NotSigned")).toBe("unsigned");
  for (const value of ["HashMismatch", "NotTrusted", "Incompatible"]) {
    expect(signatureStatus(value)).toBe("invalid");
  }
  for (const value of ["", "UnknownError", "Invalid", "Valid\nerror"]) {
    expect(signatureStatus(value)).toBe("unknown");
  }
});
