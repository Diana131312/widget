import { describe, expect, it } from "vitest";
import { BIRTHDAY_GIFT_NOTE, withBirthdayGiftComment } from "./birthdayGift";

describe("withBirthdayGiftComment", () => {
  it("leaves the guest comment alone when the box is off", () => {
    expect(withBirthdayGiftComment("  Окно ", false)).toBe("Окно");
    expect(withBirthdayGiftComment("   ", false)).toBe("");
  });

  it("sends only the gift line when the comment is empty", () => {
    expect(withBirthdayGiftComment("  ", true)).toBe(BIRTHDAY_GIFT_NOTE);
  });

  it("appends the gift line on a new line", () => {
    expect(withBirthdayGiftComment("Окно", true)).toBe(
      `Окно\n${BIRTHDAY_GIFT_NOTE}`
    );
  });

  it("does not repeat the gift line", () => {
    expect(withBirthdayGiftComment(`Окно\n${BIRTHDAY_GIFT_NOTE}`, true)).toBe(
      `Окно\n${BIRTHDAY_GIFT_NOTE}`
    );
  });
});
