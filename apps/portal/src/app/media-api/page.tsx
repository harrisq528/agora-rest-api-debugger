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

// --- Path param definitions (reused across endpoints) ---

const PARAM_APPID: PathParam = {
  key: 'appid',
  label: 'appid',
  description: '声网项目的 App ID',
  required: true,
}

const PARAM_RESOURCE_ID: PathParam = {
  key: 'resourceid',
  label: 'resourceid',
  description: '通过 acquire 接口获取的 Resource ID',
  required: true,
}

const PARAM_SID: PathParam = {
  key: 'sid',
  label: 'sid',
  description: '通过 start 接口获取的录制会话 ID',
  required: true,
}

const PARAM_CONVERTER_ID: PathParam = {
  key: 'converterId',
  label: 'converterId',
  description: '推流转码器的唯一标识',
  required: true,
}

const PARAM_REGION: PathParam = {
  key: 'region',
  label: 'region',
  description: '转码器所在区域：cn（中国大陆）、ap（亚太）、na（北美）、eu（欧洲）',
  required: true,
}

const PARAM_CNAME: PathParam = {
  key: 'cname',
  label: 'cname',
  description: '声网频道名称',
  required: true,
}

const PARAM_PLAYER_ID: PathParam = {
  key: 'playerId',
  label: 'playerId',
  description: '云端播放器实例的唯一标识',
  required: true,
}

const PARAM_INSTANCE_ID: PathParam = {
  key: 'instanceId',
  label: 'instanceId',
  description: 'RTMP 网关实例的唯一标识',
  required: true,
}

// --- Endpoint definitions ---

const MEDIA_ENDPOINTS: ApiEndpoint[] = [
  // ==================== 云端录制 - 单流录制 ====================
  {
    id: 'acquire',
    name: '获取云端录制资源',
    description: '获取云端录制所需的 Resource ID，后续用于 start/query/stop 等接口',
    method: 'POST',
    pathTemplate: '/v1/apps/{appid}/cloud_recording/acquire',
    pathParams: [PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          resourceExpiredHour: 24,
          scene: 0,
        },
      },
      null,
      2
    ),
    category: '云端录制 - 单流录制',
  },
  {
    id: 'start-individual',
    name: '开始单流录制',
    description: '以单流模式开始云端录制，分别录制频道内每个 UID 的音视频流',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/mode/individual/start',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          token: '<your_token>',
          recordingConfig: {
            maxIdleTime: 600,
            streamTypes: 2,
            channelType: 0,
            subscribeUidGroup: 0,
          },
          storageConfig: {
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
    category: '云端录制 - 单流录制',
  },
  {
    id: 'query-individual',
    name: '查询单流录制状态',
    description: '查询当前单流录制会话的状态信息',
    method: 'GET',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/individual/query',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: '',
    category: '云端录制 - 单流录制',
  },
  {
    id: 'update-individual',
    name: '更新单流录制设置',
    description: '更新单流录制的订阅名单等设置',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/individual/update',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          streamSubscribe: {
            audioUidList: {
              subscribeAudioUids: ['#allstream#'],
            },
            videoUidList: {
              subscribeVideoUids: ['#allstream#'],
            },
          },
        },
      },
      null,
      2
    ),
    category: '云端录制 - 单流录制',
  },
  {
    id: 'stop-individual',
    name: '停止单流录制',
    description: '停止当前单流录制会话并生成录制文件',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/individual/stop',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          async_stop: false,
        },
      },
      null,
      2
    ),
    category: '云端录制 - 单流录制',
  },

  // ==================== 云端录制 - 合流录制 ====================
  {
    id: 'start-mix',
    name: '开始合流录制',
    description: '以合流模式开始云端录制，将频道内所有音视频流混合录制为一个文件',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/mode/mix/start',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          token: '<your_token>',
          recordingConfig: {
            maxIdleTime: 600,
            streamTypes: 2,
            channelType: 0,
            transcodingConfig: {
              height: 640,
              width: 360,
              bitrate: 500,
              fps: 15,
              mixedVideoLayout: 1,
              backgroundColor: '#FF0000',
            },
          },
          storageConfig: {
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
    category: '云端录制 - 合流录制',
  },
  {
    id: 'query-mix',
    name: '查询合流录制状态',
    description: '查询当前合流录制会话的状态信息',
    method: 'GET',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/mix/query',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: '',
    category: '云端录制 - 合流录制',
  },
  {
    id: 'update-layout',
    name: '更新合流录制布局',
    description: '更新合流录制的视频混流布局配置',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/mix/updateLayout',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          mixedVideoLayout: 3,
          backgroundColor: '#000000',
          layoutConfig: [
            {
              uid: '1',
              x_axis: 0.0,
              y_axis: 0.0,
              width: 0.5,
              height: 0.5,
            },
            {
              uid: '2',
              x_axis: 0.5,
              y_axis: 0.0,
              width: 0.5,
              height: 0.5,
            },
          ],
        },
      },
      null,
      2
    ),
    category: '云端录制 - 合流录制',
  },
  {
    id: 'stop-mix',
    name: '停止合流录制',
    description: '停止当前合流录制会话并生成录制文件',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/mix/stop',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          async_stop: false,
        },
      },
      null,
      2
    ),
    category: '云端录制 - 合流录制',
  },

  // ==================== 云端录制 - 页面录制 ====================
  {
    id: 'acquire-web',
    name: '获取页面录制资源',
    description: '获取页面录制所需的 Resource ID，scene 设为 1 表示页面录制场景',
    method: 'POST',
    pathTemplate: '/v1/apps/{appid}/cloud_recording/acquire',
    pathParams: [PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          resourceExpiredHour: 24,
          scene: 1,
        },
      },
      null,
      2
    ),
    category: '云端录制 - 页面录制',
  },
  {
    id: 'start-web',
    name: '开始页面录制',
    description: '以页面录制模式开始云端录制，录制指定 URL 的网页内容',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/mode/web/start',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          recordingConfig: {
            maxIdleTime: 600,
            channelType: 0,
          },
          extensionServiceConfig: {
            errorHandlePolicy: 'error_abort',
            extensionServices: [
              {
                serviceName: 'web_recorder_service',
                errorHandlePolicy: 'error_abort',
                serviceParam: {
                  url: 'https://your-web-page-url.com',
                  audioProfile: 0,
                  videoWidth: 1280,
                  videoHeight: 720,
                  maxRecordingHour: 1,
                },
              },
            ],
          },
          storageConfig: {
            vendor: 2,
            region: 0,
            bucket: 'agora3334',
            accessKey: 'YOUR_ALI_ACCESS_KEY',
            secretKey: 'YOUR_ALI_ACCESS_SECRET',
            fileNamePrefix: ['WebRecording'],
          },
        },
      },
      null,
      2
    ),
    category: '云端录制 - 页面录制',
  },
  {
    id: 'query-web',
    name: '查询页面录制状态',
    description: '查询当前页面录制会话的状态信息',
    method: 'GET',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/web/query',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: '',
    category: '云端录制 - 页面录制',
  },
  {
    id: 'update-web',
    name: '更新页面录制设置',
    description: '在录制过程中更新页面录制的网页 URL 或其他配置',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/web/update',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          extensionServiceConfig: {
            extensionServices: [
              {
                serviceName: 'web_recorder_service',
                serviceParam: {
                  url: 'https://your-updated-web-page-url.com',
                  onhold: false,
                },
              },
            ],
          },
        },
      },
      null,
      2
    ),
    category: '云端录制 - 页面录制',
  },
  {
    id: 'stop-web',
    name: '停止页面录制',
    description: '停止当前页面录制会话并生成录制文件',
    method: 'POST',
    pathTemplate:
      '/v1/apps/{appid}/cloud_recording/resourceid/{resourceid}/sid/{sid}/mode/web/stop',
    pathParams: [PARAM_APPID, PARAM_RESOURCE_ID, PARAM_SID],
    bodyTemplate: JSON.stringify(
      {
        cname: 'demo_channel',
        uid: '527841',
        clientRequest: {
          async_stop: false,
        },
      },
      null,
      2
    ),
    category: '云端录制 - 页面录制',
  },

  // ==================== 旁路推流 (Media Push) ====================
  {
    id: 'create-converter',
    name: '创建推流转码器',
    description:
      '创建一个推流转码器（Converter），将 RTC 频道内的音视频流转推到 CDN。支持转码推流（多主播合流）和不转码推流（单主播直推）两种模式。',
    method: 'POST',
    pathTemplate: '/{region}/v1/projects/{appid}/rtmp-converters',
    pathParams: [PARAM_REGION, PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        converter: {
          name: 'show68_horizontal',
          transcodeOptions: {
            rtcChannel: 'show68',
            audioOptions: {
              codecProfile: 'LC-AAC',
              sampleRate: 48000,
              bitrate: 48,
              audioChannels: 1,
            },
            videoOptions: {
              canvas: {
                width: 360,
                height: 640,
                color: 0,
              },
              layout: [
                {
                  rtcStreamUid: 201,
                  region: {
                    xPos: 0,
                    yPos: 0,
                    zIndex: 1,
                    width: 360,
                    height: 320,
                  },
                  fillMode: 'fill',
                },
                {
                  rtcStreamUid: 202,
                  region: {
                    xPos: 0,
                    yPos: 320,
                    zIndex: 1,
                    width: 360,
                    height: 320,
                  },
                },
              ],
              codec: 'H.264',
              codecProfile: 'high',
              frameRate: 15,
              gop: 30,
              bitrate: 400,
            },
          },
          rtmpUrl: 'rtmp://push.example.com/live/show68',
          idleTimeout: 300,
        },
      },
      null,
      2
    ),
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'create-converter-raw',
    name: '创建推流转码器（不转码）',
    description:
      '以不转码模式创建推流转码器，直接将单个用户的媒体流推送到 CDN，适用于单主播直播场景，延迟更低。',
    method: 'POST',
    pathTemplate: '/{region}/v1/projects/{appid}/rtmp-converters',
    pathParams: [PARAM_REGION, PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        converter: {
          name: 'show68_raw',
          rawOptions: {
            rtcChannel: 'show68',
            rtcStreamUid: 201,
          },
          rtmpUrl: 'rtmp://push.example.com/live/show68',
          idleTimeout: 300,
        },
      },
      null,
      2
    ),
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'update-converter',
    name: '更新推流转码器',
    description:
      '更新指定推流转码器的配置，如视频画布、布局、推流地址等。需要传入递增的 sequence 序列号以保证更新顺序。注意：频道名、音频编码参数、视频编解码器等字段不支持更新。',
    method: 'PATCH',
    pathTemplate: '/{region}/v1/projects/{appid}/rtmp-converters/{converterId}',
    pathParams: [PARAM_REGION, PARAM_APPID, PARAM_CONVERTER_ID],
    bodyTemplate: JSON.stringify(
      {
        converter: {
          transcodeOptions: {
            videoOptions: {
              canvas: {
                width: 360,
                height: 640,
                color: 0,
              },
              layout: [
                {
                  rtcStreamUid: 201,
                  region: {
                    xPos: 0,
                    yPos: 0,
                    zIndex: 1,
                    width: 360,
                    height: 320,
                  },
                  fillMode: 'fill',
                },
                {
                  rtcStreamUid: 203,
                  region: {
                    xPos: 0,
                    yPos: 320,
                    zIndex: 1,
                    width: 360,
                    height: 320,
                  },
                },
              ],
            },
          },
        },
        fields: 'transcodeOptions.videoOptions.canvas,transcodeOptions.videoOptions.layout',
      },
      null,
      2
    ),
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'get-converter',
    name: '查询推流转码器状态',
    description: '查询指定推流转码器的运行状态及配置信息，包括连接状态（connecting/running/failed）。',
    method: 'GET',
    pathTemplate: '/{region}/v1/projects/{appid}/rtmp-converters/{converterId}',
    pathParams: [PARAM_REGION, PARAM_APPID, PARAM_CONVERTER_ID],
    bodyTemplate: '',
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'delete-converter',
    name: '删除推流转码器',
    description: '销毁指定的推流转码器，停止对应频道的推流任务。',
    method: 'DELETE',
    pathTemplate: '/{region}/v1/projects/{appid}/rtmp-converters/{converterId}',
    pathParams: [PARAM_REGION, PARAM_APPID, PARAM_CONVERTER_ID],
    bodyTemplate: '',
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'list-converters',
    name: '查询项目下所有转码器',
    description:
      '查询指定项目下所有推流转码器的列表，支持分页（每次最多返回 500 条）。可通过 cursor 参数进行翻页查询。',
    method: 'GET',
    pathTemplate: '/v1/projects/{appid}/rtmp-converters',
    pathParams: [PARAM_APPID],
    bodyTemplate: '',
    category: '旁路推流 (Media Push)',
  },
  {
    id: 'list-converters-by-channel',
    name: '查询频道下所有转码器',
    description: '查询指定项目下某个频道内的所有推流转码器列表，支持分页查询。',
    method: 'GET',
    pathTemplate: '/v1/projects/{appid}/channels/{cname}/rtmp-converters',
    pathParams: [PARAM_APPID, PARAM_CNAME],
    bodyTemplate: '',
    category: '旁路推流 (Media Push)',
  },

  // ==================== 输入在线媒体流 (Cloud Player) ====================
  {
    id: 'create-player',
    name: '创建输入在线媒体流',
    description: '创建云端播放器实例，将在线媒体流输入到 RTC 频道',
    method: 'POST',
    pathTemplate: '/v1/projects/{appid}/cloud-player/players',
    pathParams: [PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        player: {
          streamUrl: 'https://example.com/sample.mp4',
          channelName: 'demo_channel',
          token: '<your_token>',
          uid: 527841,
          idleTimeout: 300,
          playTs: 0,
          audioOptions: {
            profile: 1,
          },
        },
      },
      null,
      2
    ),
    category: '输入在线媒体流 (Cloud Player)',
  },
  {
    id: 'get-player',
    name: '查询媒体流状态',
    description: '查询指定云端播放器实例的运行状态',
    method: 'GET',
    pathTemplate: '/v1/projects/{appid}/cloud-player/players/{playerId}',
    pathParams: [PARAM_APPID, PARAM_PLAYER_ID],
    bodyTemplate: '',
    category: '输入在线媒体流 (Cloud Player)',
  },
  {
    id: 'update-player',
    name: '更新输入在线媒体流',
    description: '更新云端播放器的媒体源、播放状态等配置',
    method: 'PATCH',
    pathTemplate: '/v1/projects/{appid}/cloud-player/players/{playerId}',
    pathParams: [PARAM_APPID, PARAM_PLAYER_ID],
    bodyTemplate: JSON.stringify(
      {
        player: {
          streamUrl: 'https://example.com/another.mp4',
          audioOptions: {
            profile: 1,
          },
          isPause: false,
          seekPosition: 0,
        },
      },
      null,
      2
    ),
    category: '输入在线媒体流 (Cloud Player)',
  },
  {
    id: 'delete-player',
    name: '删除输入在线媒体流',
    description: '删除指定的云端播放器实例并停止媒体流输入',
    method: 'DELETE',
    pathTemplate: '/v1/projects/{appid}/cloud-player/players/{playerId}',
    pathParams: [PARAM_APPID, PARAM_PLAYER_ID],
    bodyTemplate: '',
    category: '输入在线媒体流 (Cloud Player)',
  },

  // ==================== RTMP 网关 ====================
  {
    id: 'create-rtmp-gateway',
    name: '创建 RTMP 网关实例',
    description: '创建 RTMP 网关实例，支持通过 RTMP 协议向 RTC 频道推流或拉流',
    method: 'POST',
    pathTemplate: '/v1/projects/{appid}/rtmp-gateway/cloud-instances',
    pathParams: [PARAM_APPID],
    bodyTemplate: JSON.stringify(
      {
        instance: {
          channelName: 'demo_channel',
          token: '<your_token>',
          uid: '527841',
          region: 'cn',
          enableH265: false,
          role: 'push',
        },
      },
      null,
      2
    ),
    category: 'RTMP 网关',
  },
  {
    id: 'get-rtmp-gateway',
    name: '查询 RTMP 网关实例',
    description: '查询指定 RTMP 网关实例的运行状态和连接信息',
    method: 'GET',
    pathTemplate:
      '/v1/projects/{appid}/rtmp-gateway/cloud-instances/{instanceId}',
    pathParams: [PARAM_APPID, PARAM_INSTANCE_ID],
    bodyTemplate: '',
    category: 'RTMP 网关',
  },
  {
    id: 'delete-rtmp-gateway',
    name: '删除 RTMP 网关实例',
    description: '删除指定的 RTMP 网关实例并断开连接',
    method: 'DELETE',
    pathTemplate:
      '/v1/projects/{appid}/rtmp-gateway/cloud-instances/{instanceId}',
    pathParams: [PARAM_APPID, PARAM_INSTANCE_ID],
    bodyTemplate: '',
    category: 'RTMP 网关',
  },
]

export default function MediaApiPage() {
  return (
    <ApiExplorer
      title="媒体服务 RESTful API"
      description="云端录制（单流/合流）、旁路推流（转码/不转码）、输入在线媒体流、RTMP 网关等媒体服务 API 演示"
      baseUrl="https://api.sd-rtn.com"
      endpoints={MEDIA_ENDPOINTS}
    />
  )
}
