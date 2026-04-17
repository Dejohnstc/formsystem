"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");

    if (auth) {
      router.replace("/admin/dashboard"); // ✅ better
    } else {
      router.replace("/admin/login"); // ✅ better
    }
  }, [router]);

  return null;
}