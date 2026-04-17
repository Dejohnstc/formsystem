"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type FormData = {
  name: string;
  email: string;
  membership: string;
};

export default function PaymentPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormData | null>(null);

  const prices: Record<string, number> = {
    "VIP $2000": 2000,
    "VIP $1500": 1500,
    "Regular $1000": 1000,
  };

  const benefits: Record<string, string[]> = {
    "VIP $2000": [
      "VIP Meet & Greet",
      "Private Events Access",
      "Direct Artist Interaction",
      "Exclusive Content",
    ],
    "VIP $1500": [
      "Premium Event Access",
      "Priority Invitations",
      "Exclusive Content",
    ],
    "Regular $1000": [
      "Event Access",
      "Fan Community Access",
    ],
  };

  useEffect(() => {
    const saved = localStorage.getItem("fan_form");

    if (!saved) {
      router.push("/form");
      return;
    }

    const parsed: FormData = JSON.parse(saved);
    setForm(parsed);
  }, [router]);

  const usdAmount = form ? prices[form.membership] : 0;

  const payWithCard = async () => {
    if (!form || !usdAmount) {
      alert("Invalid membership selected");
      return;
    }

    const key = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

    if (!key) {
      alert("Payment system not configured");
      return;
    }

    setLoading(true);

    try {
      const PaystackPop = (await import("@paystack/inline-js")).default;
      const paystack = new PaystackPop();

      paystack.newTransaction({
        key,
        email: form.email,
        amount: usdAmount * 100,
        currency: "USD",

        onSuccess: async (response: { reference: string }) => {
          const verify = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reference: response.reference,
              form,
            }),
          });

          const result = await verify.json();

          if (result.success) {
            localStorage.removeItem("fan_form");
            router.push("/success");
          } else {
            alert("Payment verification failed");
          }

          setLoading(false);
        },

        onCancel: () => {
          alert("Payment cancelled");
          setLoading(false);
        },
      });
    } catch (err) {
      console.error(err);
      alert("Payment failed");
      setLoading(false);
    }
  };

  const handleManualRedirect = (method: "Wire" | "Zelle") => {
    localStorage.setItem("manual_method", method);
    router.push("/manual-payment");
  };

  if (!form) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 text-white">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-2xl border border-white/10 p-8 rounded-2xl w-full max-w-md space-y-6 shadow-2xl"
      >

        {/* HEADER */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">
            Complete Your Membership 💳
          </h2>
          <p className="text-gray-300 text-sm">
            Secure your spot and unlock exclusive access
          </p>
        </div>

        {/* 💎 PLAN CARD */}
        <div className="bg-black/40 rounded-xl p-5 space-y-3 border border-green-500/30 shadow-lg shadow-green-500/10">

          <p className="text-gray-400 text-sm">Selected Plan</p>

          <h3 className="text-xl font-bold text-green-400">
            {form.membership}
          </h3>

          <p className="text-3xl font-bold">
            ${usdAmount.toLocaleString()} USD
          </p>

          {/* BENEFITS */}
          <ul className="text-sm text-gray-300 space-y-1 pt-2">
            {benefits[form.membership]?.map((b, i) => (
              <li key={i}>✔ {b}</li>
            ))}
          </ul>

        </div>

        {/* 💳 CARD */}
        <button
          onClick={payWithCard}
          disabled={loading}
          className="w-full bg-green-500 py-3 rounded-lg font-semibold hover:scale-105 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Processing Payment...
            </>
          ) : (
            "Pay with Card"
          )}
        </button>

        {/* ₿ CRYPTO */}
        <button
          onClick={() => router.push("/crypto")}
          className="w-full bg-white/10 py-3 rounded-lg font-semibold hover:bg-white/20 transition"
        >
          Pay with Crypto
        </button>

        {/* 🏦 WIRE */}
        <button
          onClick={() => handleManualRedirect("Wire")}
          className="w-full bg-blue-500 py-3 rounded-lg font-semibold hover:scale-105 transition"
        >
          Pay with Wire Transfer
        </button>

        {/* 💸 ZELLE */}
        <button
          onClick={() => handleManualRedirect("Zelle")}
          className="w-full bg-purple-500 py-3 rounded-lg font-semibold hover:scale-105 transition"
        >
          Pay with Zelle
        </button>

      </motion.div>
    </div>
  );
}