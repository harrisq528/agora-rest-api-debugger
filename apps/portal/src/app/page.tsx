import Link from 'next/link'
import { cn } from '@/lib/cn'

interface Module {
  id: string
  title: string
  description: string
  icon: string
  href: string
  badge?: string
}

const MODULES: Module[] = [
  {
    id: 'media-api',
    title: '媒体服务 RESTful API',
    description: '云端录制、媒体推拉流、输入在线媒体流、RTMP 网关等接口调试，支持参数配置与响应联动',
    icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z',
    href: '/media-api',
    badge: 'RESTful',
  },
  {
    id: 'conversational-ai-api',
    title: '对话式AI RESTful API',
    description: '创建、查询、更新和控制对话式 AI 智能体，适合快速验证 ConvoAI 服务端接口',
    icon: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2Zm0 14H6l-2 2V4h16v12ZM7 9h2v2H7V9Zm4 0h2v2h-2V9Zm4 0h2v2h-2V9Z',
    href: '/conversational-ai-api',
    badge: 'RESTful',
  },
  {
    id: 'translation-api',
    title: '实时转译翻译 RESTful API',
    description: '实时语音转文字、多语言翻译、字幕任务和通知服务接口调试',
    icon: 'M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04ZM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12Zm-2.62 7l1.62-4.33L19.12 17h-3.24Z',
    href: '/translation-api',
    badge: 'RESTful',
  },
]

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Agora REST API Debugger</h1>
        <p className="text-text-secondary">
          一个轻量的声网 REST API 调试台，保留认证、请求模板、代理转发、响应查看和 curl 复制能力。
        </p>
      </section>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => (
          <ModuleCard key={m.id} module={m} />
        ))}
      </div>
    </div>
  )
}

function ModuleCard({ module }: { module: Module }) {
  return (
    <Link
      href={module.href}
      className={cn(
        'group relative flex flex-col rounded-xl border border-border bg-surface p-6',
        'transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5'
      )}
    >
      {module.badge && (
        <span className="absolute right-4 top-4 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {module.badge}
        </span>
      )}

      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d={module.icon} />
        </svg>
      </div>

      <h3 className="mb-2 text-lg font-semibold group-hover:text-primary">
        {module.title}
      </h3>

      <p className="flex-1 text-sm leading-relaxed text-text-secondary">
        {module.description}
      </p>

      <div className="mt-4 flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
        进入
        <svg className="ml-1 h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
        </svg>
      </div>
    </Link>
  )
}
