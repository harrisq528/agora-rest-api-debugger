import { RtcTokenBuilder, RtcRole } from 'agora-token'
import { NextRequest, NextResponse } from 'next/server'

const AGORA_APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID ?? ''
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE ?? ''
const TOKEN_TTL = 86400

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { channelName, uid: requestedUid } = body

    if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
      return NextResponse.json({ success: false, error: 'AGORA_APP_ID or AGORA_APP_CERTIFICATE not configured' }, { status: 500 })
    }

    if (!channelName || typeof channelName !== 'string') {
      return NextResponse.json({ success: false, error: 'Missing channelName' }, { status: 400 })
    }

    const uid = requestedUid ? Number(requestedUid) : Math.floor(Math.random() * 100000) + 1

    const token = RtcTokenBuilder.buildTokenWithUid(
      AGORA_APP_ID,
      AGORA_APP_CERTIFICATE,
      channelName,
      uid,
      RtcRole.PUBLISHER,
      TOKEN_TTL,
      TOKEN_TTL,
    )

    return NextResponse.json({
      success: true,
      data: {
        token,
        appId: AGORA_APP_ID,
        channel: channelName,
        uid,
        expiresAt: Math.floor(Date.now() / 1000) + TOKEN_TTL,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
