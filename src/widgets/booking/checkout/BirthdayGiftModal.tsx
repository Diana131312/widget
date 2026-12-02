import React, { useEffect } from "react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

/** Поздравление после отметки «хочу подарок». Закрытие галочку не снимает. */
export const BirthdayGiftModal: React.FC<Props> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="booking-modal-overlay booking-modal-overlay--offer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-birthday-title"
      onClick={onClose}
    >
      <div
        className="booking-modal-card booking-modal-card--offer"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="booking-modal-close"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <X size={20} strokeWidth={2} />
        </button>
        <h2
          id="booking-birthday-title"
          className="booking-modal-title booking-birthday-modal__title"
        >
          Поздравляем🌿
        </h2>
        <p className="booking-birthday-modal__text">
          Подарок 🎁 вам вручат на ресепшене, по приезду
          <br />
          (для получения, достаточно подтвердить дату рождения документом)
        </p>
      </div>
    </div>
  );
};
