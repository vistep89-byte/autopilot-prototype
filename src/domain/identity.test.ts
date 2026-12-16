import { describe, expect, it } from "vitest";
import { defaultIdentity, validateName } from "./identity";

describe("identity", () => {
  it("suggests a different name and look for each new Autopilot", () => {
    expect(defaultIdentity(0).name).not.toBe(defaultIdentity(1).name);
    expect(defaultIdentity(0).avatar).not.toEqual(defaultIdentity(1).avatar);
  });
  it("needs a unique, short, non-empty name", () => {
    expect(validateName("  ", [])).not.toBeNull();
    expect(validateName("A very long autopilot name", [])).not.toBeNull();
    expect(validateName("atlas", ["Atlas"])).not.toBeNull();
    expect(validateName("Nova", ["Atlas"])).toBeNull();
  });
});
