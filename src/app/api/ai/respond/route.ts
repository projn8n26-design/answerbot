import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { generateAIResponse } from '@/lib/ai/claude'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function POST(request: Request) {
  const secret = request.headers.get('x-webhook-secret')
  if (secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { companyId, customerId, conversationId, message, platform } = await request.json()

  if (!companyId || !customerId || !conversationId || !message) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  await supabaseAdmin.from('messages').insert({
    conversation_id: conversationId,
    role: 'user',
    content: message,
  })

  const aiReply = await generateAIResponse({
    companyId,
    customerId,
    conversationId,
    customerMessage: message,
    platform,
  })

  await supabaseAdmin.from('messages').insert({
    conversation_id: conversationId,
    role: 'assistant',
    content: aiReply,
  })

  await supabaseAdmin.from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', conversationId)

  return NextResponse.json({ reply: aiReply })
}
