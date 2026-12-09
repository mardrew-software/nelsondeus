import { useState, type FormEvent } from "react";
import { X } from "@phosphor-icons/react";

export interface ShippingDetails {
  name: string;
  email: string;
  streetAndNumber: string;
  postalCode: string;
  city: string;
  country: string;
}

interface ShippingModalProps {
  productName: string;
  priceLabel: string;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (details: ShippingDetails) => void;
}

const EMPTY: ShippingDetails = {
  name: "",
  email: "",
  streetAndNumber: "",
  postalCode: "",
  city: "",
  country: "NL",
};

const inputClass =
  "w-full border border-ink/30 bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-ink";

export default function ShippingModal({
  productName,
  priceLabel,
  submitting,
  error,
  onClose,
  onSubmit,
}: ShippingModalProps) {
  const [details, setDetails] = useState<ShippingDetails>(EMPTY);

  function update(field: keyof ShippingDetails, value: string) {
    setDetails((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit(details);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-pink-site p-6 text-ink"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold uppercase tracking-wide">
              Shipping details
            </h2>
            <p className="text-xs text-ink/60">
              {productName} · {priceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer text-ink/60 transition-colors hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="Full name"
            autoComplete="name"
            value={details.name}
            onChange={(event) => update("name", event.target.value)}
            className={inputClass}
          />
          <input
            required
            type="email"
            placeholder="Email"
            autoComplete="email"
            value={details.email}
            onChange={(event) => update("email", event.target.value)}
            className={inputClass}
          />
          <input
            required
            placeholder="Street and number"
            autoComplete="street-address"
            value={details.streetAndNumber}
            onChange={(event) => update("streetAndNumber", event.target.value)}
            className={inputClass}
          />
          <div className="grid grid-cols-[1fr_2fr] gap-3">
            <input
              placeholder="Postal code"
              autoComplete="postal-code"
              value={details.postalCode}
              onChange={(event) => update("postalCode", event.target.value)}
              className={inputClass}
            />
            <input
              required
              placeholder="City"
              autoComplete="address-level2"
              value={details.city}
              onChange={(event) => update("city", event.target.value)}
              className={inputClass}
            />
          </div>
          <input
            required
            maxLength={2}
            placeholder="Country (e.g. NL)"
            autoComplete="country"
            value={details.country}
            onChange={(event) => update("country", event.target.value.toUpperCase())}
            className={inputClass}
          />

          {error && <p className="text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 cursor-pointer bg-ink px-6 py-3 font-medium uppercase tracking-wide text-pink-site transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Redirecting…" : "Continue to payment"}
          </button>
        </form>
      </div>
    </div>
  );
}
