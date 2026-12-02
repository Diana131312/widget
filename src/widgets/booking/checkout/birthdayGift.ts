export const BIRTHDAY_GIFT_NOTE = "Подарок на ДР";

/** Комментарий заказа: текст гостя и, если галочка стоит, фраза про подарок. */
export function withBirthdayGiftComment(
  comment: string,
  wantsGift: boolean
): string {
  const text = comment.trim();
  if (!wantsGift) return text;
  if (!text) return BIRTHDAY_GIFT_NOTE;
  const lines = text.split("\n").map((line) => line.trim());
  if (lines.includes(BIRTHDAY_GIFT_NOTE)) return text;
  return `${text}\n${BIRTHDAY_GIFT_NOTE}`;
}

/** Короткий залп в цветах виджета. Ошибка библиотеки не мешает модалке. */
export function fireBirthdayConfetti(): void {
  void import("canvas-confetti")
    .then((mod) => {
      void mod.default({
        particleCount: 140,
        spread: 78,
        origin: { y: 0.65 },
        colors: ["#c9c928", "#6b8f71", "#485548", "#f4efe4", "#ffffff"],
      });
    })
    .catch(() => undefined);
}
