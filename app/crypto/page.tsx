"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { QRCodeCanvas } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";

type Coin =
  | "BTC"
  | "ETH"
  | "BNB"
  | "LTC"
  | "USDT_ERC20"
  | "USDT_BEP20"
  | "USDT_TRC20";

const coins: Coin[] = [
  "BTC",
  "ETH",
  "BNB",
  "LTC",
  "USDT_ERC20",
  "USDT_BEP20",
  "USDT_TRC20",
];

const walletAddresses: Record<Coin, string> = {
  BTC: "bc1YourBitcoinWalletHere",
  ETH: "0xYourEthereumWalletHere",
  BNB: "0xYourBNBWalletHere",
  LTC: "ltcYourLitecoinWalletHere",
  USDT_ERC20: "0xYourERC20WalletHere",
  USDT_BEP20: "0xYourBEP20WalletHere",
  USDT_TRC20: "TYourTRC20WalletHere",
};

export default function CryptoPage() {
  const [selected, setSelected] = useState<Coin | null>(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(600); // 10 mins

  const router = useRouter();

  // ⏳ COUNTDOWN
  useEffect(() => {
    if (!selected) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [selected]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleContinue = async () => {
    if (!selected || !file) {
      alert("Complete all steps");
      return;
    }

    setLoading(true);

    try {
      const saved = localStorage.getItem("fan_form");
      if (!saved) return;

      const form = JSON.parse(saved);

      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          payment: selected,
          paymentStatus: "pending",
          proof: uploadData.url,
        }),
      });

      localStorage.removeItem("fan_form");
      router.push("/success");
    } catch {
      alert("Error");
    } finally {
      setLoading(false);
    }
  };

  const formatCoin = (coin: Coin) => {
    if (coin.includes("USDT")) {
      const [, net] = coin.split("_");
      return `USDT (${net})`;
    }
    return coin;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 text-white relative overflow-hidden">

      {/* 🌈 BACKGROUND GLOW */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute w-[500px] h-[500px] bg-green-500/20 blur-[150px] rounded-full top-[-150px] left-[-150px]" />
        <div className="absolute w-[400px] h-[400px] bg-purple-500/20 blur-[150px] rounded-full bottom-[-150px] right-[-150px]" />
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-xl w-full max-w-md space-y-6 text-center shadow-2xl">

        <h2 className="text-2xl font-bold">Pay with Crypto ₿</h2>

        {/* ⏳ TIMER */}
        {selected && (
          <p className="text-yellow-400 text-sm">
            ⏳ Time left: {formatTime(timeLeft)}
          </p>
        )}

        {/* COINS */}
        <div className="grid grid-cols-2 gap-3">
          {coins.map((coin) => (
            <motion.button
              key={coin}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelected(coin)}
              className={`p-3 rounded transition ${
                selected === coin
                  ? "bg-green-500 text-black shadow-lg shadow-green-500/40"
                  : "bg-white/10 hover:bg-white/20"
              }`}
            >
              {formatCoin(coin)}
            </motion.button>
          ))}
        </div>

        {/* WALLET */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-black/40 p-4 rounded border border-white/10 space-y-4"
            >
              <p className="text-sm text-gray-400">
                Send payment to:
              </p>

              <div className="flex justify-center">
                <QRCodeCanvas
                  value={walletAddresses[selected]}
                  size={150}
                />
              </div>

              <p className="text-green-400 break-all text-sm">
                {walletAddresses[selected]}
              </p>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(walletAddresses[selected]);
                  alert("Copied!");
                }}
                className="w-full bg-white/10 py-2 rounded hover:bg-white/20"
              >
                Copy Address
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* UPLOAD */}
        {selected && (
          <div className="space-y-3 text-left">
            <input type="file" onChange={handleFileChange} />

            {preview && (
              <img src={preview} className="rounded border" />
            )}
          </div>
        )}

        {/* BUTTON */}
        <button
          onClick={handleContinue}
          disabled={!selected || loading}
          className="w-full bg-green-500 py-3 rounded-lg font-semibold hover:scale-105 transition disabled:opacity-50"
        >
          {loading ? "Processing..." : "I Have Paid"}
        </button>

        <button
          onClick={() => router.push("/payment")}
          className="text-sm underline text-gray-400"
        >
          Back
        </button>

      </div>
    </div>
  );
}