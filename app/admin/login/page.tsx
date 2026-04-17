"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // 🔐 Redirect if already logged in
  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");
    if (auth) {
      router.replace("/admin/dashboard");
    }
  }, [router]);

  const handleLogin = () => {
    if (username === "admin" && password === "admin123") {
      localStorage.setItem("admin_auth", "true");
      router.replace("/admin/dashboard"); // ✅ better than push
    } else {
      alert("Wrong username or password");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-black text-white">
      <div className="bg-gray-900 p-6 rounded space-y-4 w-80">
        <h2 className="text-xl font-bold text-center">Admin Login</h2>

        {/* Username */}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full p-3 bg-black border border-gray-700 rounded"
        />

        {/* Password */}
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleLogin();
          }}
          className="w-full p-3 bg-black border border-gray-700 rounded"
        />

        {/* Button */}
        <button
          onClick={handleLogin}
          className="w-full bg-green-500 py-2 rounded hover:scale-105 transition"
        >
          Login
        </button>
      </div>
    </div>
  );
}