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

const APPID_PARAM: PathParam = {
  key: 'appid',
  label: 'appid',
  description: '声网 App ID',
  required: true,
}

const AGENT_ID_PARAM: PathParam = {
  key: 'agentId',
  label: 'agentId',
  description: '智能体 ID',
  required: true,
}

const CONVOAI_ENDPOINTS: ApiEndpoint[] = [
  // --- 智能体管理 ---
  {
    id: 'start-agent',
    name: '创建并启动智能体',
    description: '创建一个新的对话式 AI 智能体并加入指定频道',
    method: 'POST',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/join',
    pathParams: [APPID_PARAM],
    bodyTemplate: JSON.stringify(
      {
        name: 'demo-agent',
        properties: {
          channel: {
            channel_name: 'demo_channel',
            token: '<your_rtc_token>',
            sub_key: '<your_rtm_token>',
          },
          agent: {
            voice: {
              id: 'female-shaonv',
            },
          },
          transcript: {
            enable: true,
          },
          llm: {
            url: 'https://api.openai.com/v1/chat/completions',
            api_key: '<your_llm_api_key>',
            model: 'gpt-4o-mini',
            system_messages: [
              {
                role: 'system',
                content: '你是一个友好的AI助手。请用中文回答问题。',
              },
            ],
            max_tokens: 1024,
            temperature: 0.7,
          },
          tts: {
            vendor: 'microsoft',
            params: {
              key: '<your_azure_speech_key>',
              region: 'eastus',
              voice_name: 'zh-CN-XiaoxiaoNeural',
            },
          },
          asr: {
            language: 'zh-CN',
          },
        },
      },
      null,
      2
    ),
    category: '智能体管理',
  },
  {
    id: 'stop-agent',
    name: '停止智能体',
    description: '停止指定的对话式 AI 智能体并离开频道',
    method: 'POST',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/leave',
    pathParams: [APPID_PARAM],
    bodyTemplate: JSON.stringify(
      {
        agent_id: '<agent_id>',
      },
      null,
      2
    ),
    category: '智能体管理',
  },
  {
    id: 'query-agent',
    name: '查询智能体状态',
    description: '查询指定智能体的运行状态与配置信息',
    method: 'GET',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents/{agentId}',
    pathParams: [APPID_PARAM, AGENT_ID_PARAM],
    bodyTemplate: '',
    category: '智能体管理',
  },
  {
    id: 'list-agents',
    name: '获取智能体列表',
    description: '获取当前项目下所有对话式 AI 智能体的列表',
    method: 'GET',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents',
    pathParams: [APPID_PARAM],
    bodyTemplate: '',
    category: '智能体管理',
  },
  {
    id: 'update-agent',
    name: '更新智能体配置',
    description: '更新指定智能体的运行时配置（如 LLM 参数等）',
    method: 'PATCH',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents/{agentId}/update',
    pathParams: [APPID_PARAM, AGENT_ID_PARAM],
    bodyTemplate: JSON.stringify(
      {
        properties: {
          llm: {
            system_messages: [
              {
                role: 'system',
                content: '你是一个专业的客服助手，请用礼貌的语气回答问题。',
              },
            ],
            max_tokens: 2048,
          },
        },
      },
      null,
      2
    ),
    category: '智能体管理',
  },

  // --- 智能体交互 ---
  {
    id: 'interrupt-agent',
    name: '打断智能体',
    description: '打断智能体当前的语音输出',
    method: 'POST',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents/{agentId}/interrupt',
    pathParams: [APPID_PARAM, AGENT_ID_PARAM],
    bodyTemplate: JSON.stringify({}, null, 2),
    category: '智能体交互',
  },
  {
    id: 'speak',
    name: '广播自定义消息',
    description: '让智能体播报指定的文本内容',
    method: 'POST',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents/{agentId}/speak',
    pathParams: [APPID_PARAM, AGENT_ID_PARAM],
    bodyTemplate: JSON.stringify(
      {
        text: '欢迎来到直播间！请问有什么我可以帮助您的？',
      },
      null,
      2
    ),
    category: '智能体交互',
  },
  {
    id: 'get-history',
    name: '获取对话历史',
    description: '获取智能体的完整对话历史记录',
    method: 'GET',
    pathTemplate: '/api/conversational-ai/v1/projects/{appid}/agents/{agentId}/history',
    pathParams: [APPID_PARAM, AGENT_ID_PARAM],
    bodyTemplate: '',
    category: '智能体交互',
  },
]

export default function ConversationalAiApiPage() {
  return (
    <ApiExplorer
      title="对话式AI RESTful API"
      description="ConvoAI 引擎服务端 API — 创建、管理和控制对话式 AI 智能体"
      baseUrl="https://api.agora.io"
      endpoints={CONVOAI_ENDPOINTS}
    />
  )
}
