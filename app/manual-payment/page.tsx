"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

type FormData = {
  name: string;
  email: string;
  membership: string;
};

export default function ManualPaymentPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormData | null>(null);
  const [method, setMethod] = useState<"Wire" | "Zelle" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const prices: Record<string, number> = {
    "VIP $2000": 2000,
    "VIP $1500": 1500,
    "Regular $1000": 1000,
  };

  useEffect(() => {
    const saved = localStorage.getItem("fan_form");
    const savedMethod = localStorage.getItem("manual_method");

    if (!saved || !savedMethod) {
      router.push("/payment");
      return;
    }

    setForm(JSON.parse(saved));
    setMethod(savedMethod as "Wire" | "Zelle");
  }, [router]);

  const usdAmount = form ? prices[form.membership] || 10 : 0;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!form || !method || !file) {
      alert("Please upload proof of payment");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          payment: method,
          paymentStatus: "pending",
          proof: uploadData.url,
        }),
      });

      localStorage.removeItem("fan_form");
      localStorage.removeItem("manual_method");

      router.push("/success");
    } catch (err) {
      console.error(err);
      alert("Submission failed");
    } finally {
      setLoading(false);
    }
  };

  if (!form || !method) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 text-white">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-2xl border border-white/10 p-8 rounded-2xl w-full max-w-lg space-y-6 shadow-2xl"
      >

        {/* HEADER */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">
            {method} Payment
          </h2>
          <p className="text-gray-300 text-sm">
            Complete your transfer and upload proof below
          </p>
        </div>

        {/* AMOUNT */}
        <div className="bg-black/40 rounded-xl p-5 text-center">
          <p className="text-gray-400 text-sm">Amount</p>
          <p className="text-green-400 text-3xl font-bold">
            ${usdAmount.toLocaleString()}
          </p>
        </div>

        {/* PAYMENT DETAILS */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3 text-sm">

          {method === "Wire" && (
            <>
              <p><span className="text-gray-400">Bank:</span> Chase Bank</p>
              <p><span className="text-gray-400">Account Name:</span> Alex Storm LLC</p>
              <p><span className="text-gray-400">Account Number:</span> 123456789</p>
              <p><span className="text-gray-400">Routing:</span> 987654321</p>
            </>
          )}

          {method === "Zelle" && (
            <>
              <p><span className="text-gray-400">Zelle Email:</span> payments@alexstorm.com</p>
              <p><span className="text-gray-400">Name:</span> Alex Storm</p>
            </>
          )}
        </div>

        {/* UPLOAD */}
        <div className="space-y-3">
          <label className="text-sm text-gray-400">
            Upload Payment Proof
          </label>

          <input
            type="file"
            onChange={handleFile}
            className="w-full text-sm"
          />

          {preview && (
            <img
              src={preview}
              alt="preview"
              className="rounded-lg border border-white/10"
            />
          )}
        </div>

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-green-500 py-3 rounded-lg font-semibold hover:scale-105 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Submitting...
            </>
          ) : (
            "Submit Payment"
          )}
        </button>

        {/* BACK */}
        <button
          onClick={() => router.push("/payment")}
          className="text-sm text-gray-400 underline text-center w-full"
        >
          Back
        </button>

      </motion.div>
    </div>
  );
}