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
    id: 'start-transcription',
    name: '开始实时转录翻译',
    description: '启动一个新的实时语音转录翻译任务，支持配置转录语言、翻译语言对和字幕存储',
    method: 'POST',
    pathTemplate: '/v1/projects/{appid}/rtsc/speech-to-text/tasks',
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
        languages: ['zh-CN'],
        maxIdleTime: 60,
        rtcConfig: {
          channelName: 'demo_channel',
          subBotUid: '100',
          pubBotUid: '101',
          subBotToken: '<your_sub_bot_token>',
          pubBotToken: '<your_pub_bot_token>',
        },
        translateConfig: {
          forceTranslateInterval: 2,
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
    id: 'query-task',
    name: '查询转录翻译任务状态',
    description: '根据任务 ID 查询当前转录翻译任务的运行状态',
    method: 'GET',
    pathTemplate: '/v1/projects/{appid}/rtsc/speech-to-text/tasks/{taskId}',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'taskId',
        label: 'taskId',
        description: '转录翻译任务 ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '实时转录翻译',
  },
  {
    id: 'update-task',
    name: '更新转录翻译任务',
    description: '更新正在运行的转录翻译任务配置，如语言和翻译语言对',
    method: 'PATCH',
    pathTemplate: '/v1/projects/{appid}/rtsc/speech-to-text/tasks/{taskId}',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'taskId',
        label: 'taskId',
        description: '转录翻译任务 ID',
        required: true,
      },
    ],
    bodyTemplate: JSON.stringify(
      {
        languages: ['zh-CN', 'en-US'],
        translateConfig: {
          forceTranslateInterval: 3,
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
    id: 'stop-task',
    name: '停止转录翻译任务',
    description: '停止并删除指定的转录翻译任务',
    method: 'DELETE',
    pathTemplate: '/v1/projects/{appid}/rtsc/speech-to-text/tasks/{taskId}',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
      {
        key: 'taskId',
        label: 'taskId',
        description: '转录翻译任务 ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '实时转录翻译',
  },
  {
    id: 'list-languages',
    name: '获取支持的语言列表',
    description: '查询当前支持的转录和翻译语言列表',
    method: 'GET',
    pathTemplate: '/v1/projects/{appid}/rtsc/speech-to-text/languages',
    pathParams: [
      {
        key: 'appid',
        label: 'appid',
        description: '声网项目的 App ID',
        required: true,
      },
    ],
    bodyTemplate: '',
    category: '支持的语言',
  },
  {
    id: 'get-ncs-ip',
    name: '获取消息通知服务器 IP',
    description: '获取声网消息通知服务 (NCS) 的服务器 IP 地址列表',
    method: 'GET',
    pathTemplate: '/v2/ncs/ip',
    pathParams: [],
    bodyTemplate: '',
    category: '通知服务',
  },
]

export default function TranslationApiPage() {
  return (
    <ApiExplorer
      title="实时转译翻译 RESTful API"
      description="实时语音转文字 (STT)、多语言翻译服务端 API — 支持字幕生成与多语种互译"
      baseUrl="https://api.agora.io"
      endpoints={TRANSLATION_ENDPOINTS}
    />
  )
}
