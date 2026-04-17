"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";

type Submission = {
  _id: string;
  name: string;
  email: string;
  country: string;
  state: string;
  address: string;
  phone: string;
  gender: string;
  age: string;
  marital: string;
  occupation: string;
  duration: string;
  membership: string;
  payment: string;
  rating: string;
  createdAt: string;

  // 🔥 NEW
  paymentStatus?: "pending" | "approved" | "rejected";
  proof?: string;
};

type Message = {
  message: string;
  sender: "admin" | "user";
  createdAt: string;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [data, setData] = useState<Submission[]>([]);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [reply, setReply] = useState("");
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // 🔐 Auth
  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");
    if (!auth) router.replace("/admin/login");
  }, [router]);

  // 📊 Fetch
  useEffect(() => {
    fetch("/api/admin/submissions")
      .then((res) => res.json())
      .then((res: Submission[]) => setData(res));
  }, []);

  // 🔍 Filter
  const filtered = useMemo(() => {
    return data.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, data]);

  // 💬 Fetch messages
  useEffect(() => {
    if (!selected) return;

    fetch(`/api/messages?userId=${selected._id}`)
      .then((res) => res.json())
      .then((res: Message[]) => setMessages(res));
  }, [selected]);

  // 📩 Reply
  const sendReply = async () => {
    if (!reply || !selected) return;

    await fetch("/api/admin/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: selected.email,
        message: reply,
        userId: selected._id,
      }),
    });

    setMessages((prev) => [
      ...prev,
      {
        message: reply,
        sender: "admin",
        createdAt: new Date().toISOString(),
      },
    ]);

    setReply("");
  };

  // 🔥 UPDATE STATUS
  const updateStatus = async (status: "approved" | "rejected") => {
    if (!selected) return;

    await fetch("/api/admin/update-status", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: selected._id,
        status,
      }),
    });

    // update UI
    setSelected({ ...selected, paymentStatus: status });

    setData((prev) =>
      prev.map((item) =>
        item._id === selected._id
          ? { ...item, paymentStatus: status }
          : item
      )
    );
  };

  const logout = () => {
    localStorage.removeItem("admin_auth");
    router.replace("/admin/login");
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      
      {/* LEFT */}
      <div className="w-1/3 border-r border-gray-800 p-4 flex flex-col">
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Dashboard</h2>
          <button onClick={logout} className="bg-red-500 px-3 py-1 rounded">
            Logout
          </button>
        </div>

        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 p-2 rounded bg-gray-900 border border-gray-700"
        />

        <div className="overflow-y-auto flex-1">
          {filtered.map((item) => (
            <div
              key={item._id}
              onClick={() => setSelected(item)}
              className={`p-3 mb-2 rounded cursor-pointer ${
                selected?._id === item._id
                  ? "bg-green-500"
                  : "bg-gray-900 hover:bg-gray-800"
              }`}
            >
              <p>{item.name}</p>
              <p className="text-sm text-gray-400">{item.email}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex-1 p-6 flex flex-col">
        {selected ? (
          <>
            <h2 className="text-2xl font-bold">{selected.name}</h2>
            <p className="text-gray-400">{selected.email}</p>

            {/* 🔥 STATUS */}
            <p
              className={`mt-2 font-semibold ${
                selected.paymentStatus === "approved"
                  ? "text-green-400"
                  : selected.paymentStatus === "rejected"
                  ? "text-red-400"
                  : "text-yellow-400"
              }`}
            >
              Status: {selected.paymentStatus || "pending"}
            </p>

            {/* 🔥 PROOF */}
            {selected.proof && (
              <div className="mt-4">
                <p className="text-sm text-gray-400">Payment Proof</p>
                <img
                  src={selected.proof}
                  className="w-64 rounded border mt-2"
                />
              </div>
            )}

            {/* 🔥 ACTIONS */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => updateStatus("approved")}
                className="bg-green-500 px-4 py-2 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => updateStatus("rejected")}
                className="bg-red-500 px-4 py-2 rounded"
              >
                Reject
              </button>
            </div>

            {/* CHAT */}
            <div className="flex-1 overflow-y-auto mt-6 space-y-2">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded ${
                    msg.sender === "admin"
                      ? "bg-green-500 text-black ml-auto"
                      : "bg-gray-800"
                  }`}
                >
                  {msg.message}
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-3">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                className="flex-1 p-3 bg-gray-900 border rounded"
              />
              <button onClick={sendReply} className="bg-green-500 px-4">
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a user
          </div>
        )}
      </div>
    </div>
  );
}