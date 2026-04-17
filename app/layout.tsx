import "./globals.css"; // 🔥 THIS WAS MISSING

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative min-h-screen text-white overflow-x-hidden">

        {/* 🔥 BACKGROUND IMAGE */}
        <div
          className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/bg.jpg')",
          }}
        />

        {/* 🔥 DARK OVERLAY */}
        <div className="fixed inset-0 -z-10 bg-black/75" />

        {/* CONTENT */}
        <main className="relative z-10">
          {children}
        </main>

      </body>
    </html>
  );
}