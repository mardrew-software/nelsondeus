import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";

export default function StoreReturn() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("Missing payment reference.");
      return;
    }
    fetch(`/api/payment/${id}`)
      .then((res) => res.json())
      .then((data: { status?: string }) => setStatus(data.status ?? null))
      .catch(() => setError("Could not verify your payment."));
  }, [id]);

  const message =
    status === "paid"
      ? "Thank you! Your payment went through."
      : status
        ? `Payment status: ${status}.`
        : null;

  return (
    <Layout title="thanks">
      <div className="flex flex-col items-center gap-6 px-6 py-24 text-center">
        {error && <div className="text-red-700">{error}</div>}
        {!error && !message && <div className="text-ink/60">Checking your payment…</div>}
        {message && <div className="text-xl text-ink">{message}</div>}
        <Link
          to="/store"
          className="rounded-full bg-ink px-6 py-3 font-medium uppercase tracking-wide text-pink-site transition-opacity hover:opacity-80"
        >
          Back to store
        </Link>
      </div>
    </Layout>
  );
}
