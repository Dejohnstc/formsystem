"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  // ⏳ Countdown logic
  useEffect(() => {
    if (countdown === 0) {
      router.push("/"); // 👉 change to dashboard if needed
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white px-4">
      <div className="bg-gray-900 p-8 rounded-2xl w-full max-w-md text-center space-y-6 shadow-xl border border-gray-800">
        
        {/* 🎉 Title */}
        <h2 className="text-3xl font-bold text-green-400">
          🎉 Welcome to the Fan Membership!
        </h2>

        {/* 📄 Message */}
        <p className="text-gray-300 text-sm leading-relaxed">
          Your payment was successful and your membership has been activated.
          You are now officially part of the exclusive fan community 💫
        </p>

        {/* 💎 Benefits */}
        <div className="bg-black/40 p-4 rounded-lg text-left text-sm space-y-2 border border-gray-800">
          <p>✅ Access to exclusive content</p>
          <p>✅ Priority updates & announcements</p>
          <p>✅ Direct fan engagement opportunities</p>
          <p>✅ Special recognition perks</p>
        </div>

        {/* ⏳ Countdown */}
        <p className="text-gray-400 text-sm">
          Redirecting you in{" "}
          <span className="text-green-400 font-bold">
            {countdown}
          </span>{" "}
          seconds...
        </p>

        {/* 🔘 Button */}
        <button
          onClick={() => router.push("/")}
          className="w-full bg-green-500 py-3 rounded-lg font-semibold hover:scale-105 transition"
        >
          Go to Dashboard
        </button>

        {/* 📝 Footer */}
        <p className="text-xs text-gray-500">
          If you have any issues, contact support anytime.
        </p>

      </div>
    </div>
  );
}