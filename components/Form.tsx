"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

/* ================= TYPES ================= */

type CountryApi = {
  name: { common: string };
  idd?: {
    root?: string;
    suffixes?: string[];
  };
};

type StateApi = {
  name: string;
};

type FormData = {
  name: string;
  email: string;
  dob: string;
  gender: string;
  age: string;
  country: string;
  state: string;
  address: string;
  phone: string;
  marital: string;
  occupation: string;
  duration: string;
  membership: string;
  payment: string;
  rating: string;
};

/* ================= COMPONENT ================= */

export default function Form() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [countries, setCountries] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [countryData, setCountryData] = useState<CountryApi[]>([]);
  const [countryCode, setCountryCode] = useState<string>("");

  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    dob: "",
    gender: "",
    age: "",
    country: "",
    state: "",
    address: "",
    phone: "",
    marital: "",
    occupation: "",
    duration: "",
    membership: "",
    payment: "",
    rating: "",
  });

  const questions = [
    { key: "name", label: "What is your full name?" },
    { key: "email", label: "What is your email?" },
    { key: "dob", label: "Date of Birth" },
    { key: "gender", label: "Gender" },
    { key: "age", label: "Age" },
    { key: "country", label: "Country" },
    { key: "state", label: "State" },
    { key: "address", label: "House Address" },
    { key: "phone", label: "Phone Number" },
    { key: "marital", label: "Marital Status" },
    { key: "occupation", label: "Occupation" },
    { key: "duration", label: "How long have you been a fan?" },
    { key: "membership", label: "Membership Options" },
    { key: "payment", label: "Payment Method" },
    { key: "rating", label: "Rate Us (1–5)" },
  ] as const;

  const currentKey = questions[step].key;

  /* ================= HANDLERS ================= */

  const handleChange = (value: string) => {
    setForm((prev) => ({ ...prev, [currentKey]: value }));
    setError("");
  };

  const validate = () => {
    const value = form[currentKey];

    if (!value) {
      setError("This field is required");
      return false;
    }

    if (currentKey === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        setError("Enter a valid email");
        return false;
      }
    }

    if (currentKey === "age" && isNaN(Number(value))) {
      setError("Age must be a number");
      return false;
    }

    if (currentKey === "phone" && value.length < 7) {
      setError("Invalid phone number");
      return false;
    }

    if (currentKey === "rating") {
      const num = Number(value);
      if (num < 1 || num > 5) {
        setError("Rating must be 1–5");
        return false;
      }
    }

    return true;
  };

  const next = () => {
    if (!validate()) return;

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = () => {
    setLoading(true);

    try {
      localStorage.setItem(
        "fan_form",
        JSON.stringify({
          ...form,
          phone: `${countryCode}${form.phone}`,
        })
      );

      setTimeout(() => {
        router.push("/payment");
      }, 500);
    } catch (err) {
      console.error(err);
      alert("Error");
    } finally {
      setLoading(false);
    }
  };

  /* ================= EFFECTS ================= */

  // 🌍 Countries + phone codes
useEffect(() => {
  const load = async () => {
    try {
      const res = await fetch(
        "https://restcountries.com/v3.1/all?fields=name,idd"
      );

      if (!res.ok) throw new Error("Failed");

      const data = await res.json();

      // 🔥 SAFE GUARD
      if (!Array.isArray(data)) {
        throw new Error("Invalid response");
      }

      const typed: CountryApi[] = data;

      setCountryData(typed);

      const list = typed
        .map((c) => c.name.common)
        .sort();

      setCountries(list);

    } catch (err) {
      console.error("Country fetch error:", err);

      // ✅ FALLBACK (NO CRASH)
      setCountries(["Nigeria", "United States", "United Kingdom"]);
      setCountryData([]);
    }
  };

  load();
}, []);

  // 🏙 States
  useEffect(() => {
    if (!form.country) return;

    const loadStates = async () => {
      try {
        const res = await fetch(
          "https://countriesnow.space/api/v0.1/countries/states",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: form.country }),
          }
        );

        const data = await res.json();

        if (!data?.data?.states) {
          setStates([]);
          return;
        }

        setStates(data.data.states.map((s: StateApi) => s.name));
      } catch {
        setStates([]);
      }
    };

    loadStates();
  }, [form.country]);

  // 📱 Phone code
  useEffect(() => {
    if (!form.country) return;

    const match = countryData.find(
      (c) => c.name.common === form.country
    );

    if (match?.idd?.root) {
      const suffix = match.idd.suffixes?.[0] || "";
      setCountryCode(`${match.idd.root}${suffix}`);
    } else {
      setCountryCode("");
    }
  }, [form.country, countryData]);

  const progress = ((step + 1) / questions.length) * 100;

  /* ================= UI ================= */

return (
  <div className="w-full max-w-xl mx-auto text-center space-y-10">

    {/* 🔥 GLASS CONTAINER */}
    <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl space-y-8">

      {/* 🚀 PROGRESS */}
      <div className="space-y-2">
        <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-400 to-emerald-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-gray-400">
          Step {step + 1} of {questions.length}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >

          {/* 🧠 QUESTION */}
          <h2 className="text-2xl md:text-3xl font-bold">
            {questions[step].label}
          </h2>

          {/* 🌍 COUNTRY */}
          {currentKey === "country" && (
            <select
              value={form.country}
              onChange={(e) => handleChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-black text-white border border-white/20 focus:border-green-400 outline-none"
            >
              <option value="">Select your country</option>
              {countries.map((c) => (
                <option key={c} value={c} className="bg-black text-white">
                  {c}
                </option>
              ))}
            </select>
          )}

          {/* 🏙 STATE */}
          {currentKey === "state" && (
            <select
              value={form.state}
              onChange={(e) => handleChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-black text-white border border-white/20 focus:border-green-400 outline-none"
            >
              <option value="">Select your state</option>
              {states.map((s) => (
                <option key={s} value={s} className="bg-black text-white">
                  {s}
                </option>
              ))}
            </select>
          )}

          {/* 📅 DOB (FIXED CALENDAR) */}
          {currentKey === "dob" && (
            <input
              type="date"
              value={form.dob}
              onChange={(e) => handleChange(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
              className="w-full p-4 rounded-xl bg-white/10 border border-white/10 focus:border-green-400 outline-none text-white"
            />
          )}

          {/* 📱 PHONE */}
          {currentKey === "phone" && (
            <div className="flex gap-2">
              <span className="bg-white/10 px-4 py-3 rounded-xl border border-white/10">
                {countryCode || "+--"}
              </span>

              <input
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/10 focus:border-green-400 outline-none"
              />
            </div>
          )}

          {/* 🔥 PREMIUM OPTIONS (PAYMENT REMOVED) */}
          {["gender","marital","occupation","membership"].includes(currentKey) ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {(currentKey === "gender"
                ? ["Male","Female","Others"]
                : currentKey === "marital"
                ? ["Single","Married","Divorced","Separated"]
                : currentKey === "occupation"
                ? ["Working","Student","Business Owner","Retired"]
                : [
                    { label: "VIP Access", price: "$2000", value: "VIP $2000", badge: "Most Popular" },
                    { label: "Premium Access", price: "$1500", value: "VIP $1500" },
                    { label: "Regular Access", price: "$1000", value: "Regular $1000" },
                  ]
              ).map((option) => {

                const value =
                  typeof option === "string" ? option : option.value;

                const label =
                  typeof option === "string" ? option : option.label;

                const price =
                  typeof option === "string" ? null : option.price;

                const badge =
                  typeof option === "string" ? null : option.badge;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleChange(value)}
                    className={`relative p-4 rounded-xl border transition text-left ${
                      form[currentKey] === value
                        ? "bg-green-500 text-black border-green-400 shadow-lg shadow-green-500/30"
                        : "bg-white/10 border-white/10 hover:bg-white/20"
                    }`}
                  >

                    {badge && (
                      <span className="absolute top-2 right-2 text-xs bg-yellow-400 text-black px-2 py-1 rounded">
                        {badge}
                      </span>
                    )}

                    <div className="font-semibold">{label}</div>

                    {price && (
                      <div className="text-sm text-gray-300">
                        {price}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

          ) : (

            /* ✨ DEFAULT INPUT */
            !["country", "state", "phone", "dob"].includes(currentKey) && (
              <input
                value={form[currentKey]}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={
                  currentKey === "name"
                    ? "Enter your full name"
                    : currentKey === "email"
                    ? "Enter your email address"
                    : currentKey === "age"
                    ? "Enter your age"
                    : currentKey === "address"
                    ? "Enter your full address"
                    : currentKey === "duration"
                    ? "How long have you been a fan?"
                    : currentKey === "rating"
                    ? "Rate us from 1 to 5"
                    : "Type your answer..."
                }
                className="w-full p-4 rounded-xl bg-white/10 border border-white/10 focus:border-green-400 outline-none placeholder:text-gray-400"
              />
            )
          )}

          {/* ❌ ERROR */}
          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

        </motion.div>
      </AnimatePresence>

      {/* 🔥 BUTTONS */}
      <div className="flex justify-between items-center gap-4">

        <button
          onClick={back}
          disabled={step === 0}
          className="px-6 py-2 rounded-lg bg-white/10 border border-white/10 hover:bg-white/20 transition disabled:opacity-40"
        >
          Back
        </button>

        <button
          onClick={next}
          disabled={loading}
          className="px-6 py-2 rounded-lg bg-green-500 hover:bg-green-600 transition font-semibold flex items-center gap-2 disabled:opacity-50"
        >
          {step === questions.length - 1 ? (
            loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Processing...
              </>
            ) : (
              "Proceed to Payment"
            )
          ) : (
            "Next"
          )}
        </button>

      </div>

    </div>
  </div>
);
}