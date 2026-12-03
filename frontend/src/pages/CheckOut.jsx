
import api from "../../api/api.js";
import { useState } from "react";
import {
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  LockKeyhole,
  Loader2,
} from "lucide-react";

export default function CheckOut({
  onContinue,
  loading = false,
}) {
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const methods = [
    {
      id: "cod",
      title: "Cash on Delivery",
      description: "Pay when your order arrives at your doorstep",
      icon: Banknote,
    },
  ];

  const handleOrder = async () => {
    if (submitting || loading) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post("/order/book");

      if (response.status === 200 || response.status === 201) {
        onContinue?.(response.data);
      }
    } catch (err) {
      console.error("Order placement failed:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isLoading = submitting || loading;

  return (
    <div className="w-full rounded-xl border border-[#E8B9AA] bg-[#FBF8F4] p-5 sm:p-7">

      {/* Header */}
      <div className="mb-7">
        <h2 className="text-xl font-bold text-[#252525] sm:text-2xl">
          Select Payment Method
        </h2>

        <p className="mt-2 text-sm text-[#66534D]">
          Choose your preferred payment method to continue.
        </p>
      </div>

      {/* Payment Methods */}
      <div className="space-y-4">
        {methods.map((method) => {
          const Icon = method.icon;
          const selected = paymentMethod === method.id;

          return (
            <button
              type="button"
              key={method.id}
              disabled={isLoading}
              onClick={() => setPaymentMethod(method.id)}
              className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200 sm:p-5 ${
                selected
                  ? "border-[#26735F] bg-[#26735F]/5"
                  : "border-[#E8B9AA] bg-white hover:border-[#26735F]"
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${
                  selected
                    ? "bg-[#26735F] text-white"
                    : "bg-[#F5F0EB] text-[#26735F]"
                }`}
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-[#252525]">
                  {method.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#705D55] sm:text-sm">
                  {method.description}
                </p>
              </div>

              <div
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  selected
                    ? "border-[#26735F] bg-[#26735F]"
                    : "border-[#CDBDB5] bg-white"
                }`}
              >
                {selected && (
                  <CheckCircle2 size={14} className="text-white" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Payment Information */}
      <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#E8B9AA] bg-white p-4">
        <ShieldCheck
          size={21}
          className="mt-0.5 shrink-0 text-[#26735F]"
        />

        <div>
          <p className="text-sm font-semibold text-[#252525]">
            Pay at Your Doorstep
          </p>

          <p className="mt-1 text-xs leading-5 text-[#705D55]">
            Pay for your order when it gets delivered.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Place Order */}
      <button
        type="button"
        onClick={handleOrder}
        disabled={isLoading || !paymentMethod}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7E2118] px-5 py-3.5 font-semibold text-white transition-colors hover:bg-[#651A13] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Placing Order...
          </>
        ) : (
          <>
            Place Order
            <ArrowRight size={18} />
          </>
        )}
      </button>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#26735F]">
        <LockKeyhole size={14} />
        <span>Secure Checkout</span>
      </div>
    </div>
  );
}
