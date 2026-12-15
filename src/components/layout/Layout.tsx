import { Footer } from "../footer/Footer";
import { Header } from "../header/Header";

type LayoutProps = {
  children: React.ReactNode
  showHeader?: boolean
  beforeLogout?: () => boolean
}

export function Layout({ children, showHeader = true, beforeLogout }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      {showHeader && <Header beforeLogout={beforeLogout} />}
      <main className="grow">
        <div className="max-w-[1600px] w-full mx-auto py-8 px-4 sm:px-8 lg:px-12">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
