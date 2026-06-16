'use client'

import { ApiExplorer } from '@/components/api-explorer'

interface PathParam {
  key: string
  label: string
  description: string
  required: boolean
}

interface ApiEndpoint {
  id: string
  name: string
  description: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  pathTemplate: string
  pathParams: PathParam[]
  bodyTemplate: string
  category: string
}

const TRANSLATION_ENDPOINTS: ApiEndpoint[] = [
  {
    id: 'join-agent',
    name: '加入频道开始实时转录翻译',
    description: '启动一个新的实时转录翻译 Agent，加入指定 RTC 频道并开始转写/翻译',
    method: 'POST',
    pathTemplate: '/api/speech-to-text/v1/projects/{appid}/join',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
    ],
    bodyTemplate: JSON.stringify(
      {
        name: 'stt-demo-agent',
        languages: ['zh-CN'],
        maxIdleTime: 60,
        rtcConfig: {
          channelName: 'demo_channel',
          pubBotUid: '101',
          pubBotToken: '<your_token>',
        },
        translateConfig: {
          languages: [
            {
              source: 'zh-CN',
              target: ['en-US', 'ja-JP'],
            },
          ],
        },
        captionConfig: {
          storage: {
            vendor: 2,
            region: 0,
            bucket: 'agora3334',
            accessKey: 'YOUR_ALI_ACCESS_KEY',
            secretKey: 'YOUR_ALI_ACCESS_SECRET',
            fileNamePrefix: ['Recording33'],
          },
        },
      },
      null,
      2
    ),
    category: '实时转录翻译',
  },
  {
    id: 'get-agent',
    name: '获取实时转录翻译状态',
    description: '根据 Agent ID 查询当前实时转录翻译任务的运行状态',
    method: 'GET',
    pathTemplate: '/api/speech-to-text/v1/projects/{appid}/agents/{agentId}',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'agentId',
        label: 'agentId',
        description: 'join 接口返回的 Agent ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '实时转录翻译',
  },
  {
    id: 'update-agent',
    name: '更新实时转录翻译配置',
    description: '更新正在运行的实时转录翻译 Agent 配置，如识别语言、订阅 UID 或翻译语言对',
    method: 'POST',
    pathTemplate:
      '/api/speech-to-text/v1/projects/{appid}/agents/{agentId}/update?sequenceId=1&updateMask=translateConfig.enable,translateConfig.languages',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'agentId',
        label: 'agentId',
        description: 'join 接口返回的 Agent ID',
        required: true,
      },
    ],
    bodyTemplate: JSON.stringify(
      {
        translateConfig: {
          enable: true,
          languages: [
            {
              source: 'zh-CN',
              target: ['en-US', 'ja-JP', 'ko-KR'],
            },
            {
              source: 'en-US',
              target: ['zh-CN'],
            },
          ],
        },
      },
      null,
      2
    ),
    category: '实时转录翻译',
  },
  {
    id: 'leave-agent',
    name: '停止实时转录翻译',
    description: '让指定实时转录翻译 Agent 离开频道并停止任务',
    method: 'POST',
    pathTemplate: '/api/speech-to-text/v1/projects/{appid}/agents/{agentId}/leave',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'agentId',
        label: 'agentId',
        description: 'join 接口返回的 Agent ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '实时转录翻译',
  },
  {
    id: 'list-agents',
    name: '获取实时转录翻译任务列表',
    description: '获取当前项目下的实时转录翻译 Agent 列表',
    method: 'GET',
    pathTemplate: '/api/speech-to-text/v1/projects/{appid}/agents',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '实时转录翻译',
  },
]

export default function TranslationApiPage() {
  return (
    <ApiExplorer
      title="实时转译翻译 RESTful API"
      description="实时语音转文字 (STT)、多语言翻译服务端 API — 支持字幕生成与多语种互译"
      baseUrl="https://api.sd-rtn.com"
      baseUrlOptions={[
        {
          label: '国内版（声网）',
          baseUrl: 'https://api.sd-rtn.com',
          pathPrefix: '/cn',
        },
        {
          label: '国际版（Agora）',
          baseUrl: 'https://api.agora.io',
        },
      ]}
      endpoints={TRANSLATION_ENDPOINTS}
    />
  )
}
