import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Agora REST API Debugger',
  description: 'Agora REST API 调试工具，支持媒体服务、对话式 AI 与实时转译翻译接口调试',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-surface font-sans text-text-primary antialiased">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </body>
    </html>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-3">
          <span className="text-xl font-bold text-primary">Agora</span>
          <span className="text-sm text-text-secondary">REST API Debugger</span>
        </a>
        <nav className="flex items-center gap-5 text-sm">
          <a href="/media-api" className="text-text-secondary transition-colors hover:text-text-primary">
            媒体服务 API
          </a>
          <a href="/conversational-ai-api" className="text-text-secondary transition-colors hover:text-text-primary">
            对话式AI API
          </a>
          <a href="/translation-api" className="hidden text-text-secondary transition-colors hover:text-text-primary lg:block">
            转译翻译 API
          </a>
          <a
            href="https://doc.shengwang.cn/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary transition-colors hover:text-text-primary"
          >
            官方文档
          </a>
        </nav>
      </div>
    </header>
  )
}
