import "./globals.css"
import Sidebar from "./components/sidebar/sidebar"

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-amber-400 bg-[radial-gradient(circle_at_top,_#eef4ff_0%,_#f6f8fc_35%,_#f8f9fb_100%)] text-slate-900 antialiased md:flex">
        <Sidebar />
        <main className="min-h-[calc(100vh-14rem)] flex-1 p-4 md:min-h-screen md:p-8">
          {children}
        </main>
      </body>
    </html>
  )
}
