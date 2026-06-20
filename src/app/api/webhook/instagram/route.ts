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

  const body = await request.json()
  const { page_id, sender_id, message_text, sender_name } = body

  if (!page_id || !sender_id || !message_text) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const { data: company } = await supabaseAdmin
    .from('companies')
    .select('id')
    .eq('instagram_page_id', page_id)
    .single()

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 })
  }

  let { data: customer } = await supabaseAdmin
    .from('customers')
    .select('id')
    .eq('company_id', company.id)
    .eq('platform_id', sender_id)
    .eq('platform', 'instagram')
    .single()

  if (!customer) {
    const { data: newCustomer } = await supabaseAdmin
      .from('customers')
      .insert({ company_id: company.id, name: sender_name || sender_id, platform_id: sender_id, platform: 'instagram' })
      .select('id')
      .single()
    customer = newCustomer
  }

  let { data: conversation } = await supabaseAdmin
    .from('conversations')
    .select('id')
    .eq('company_id', company.id)
    .eq('customer_id', customer!.id)
    .eq('platform', 'instagram')
    .eq('status', 'active')
    .single()

  if (!conversation) {
    const { data: newConv } = await supabaseAdmin
      .from('conversations')
      .insert({ company_id: company.id, customer_id: customer!.id, platform: 'instagram' })
      .select('id')
      .single()
    conversation = newConv
  }

  const aiReply = await generateAIResponse({
    companyId: company.id,
    customerId: customer!.id,
    conversationId: conversation!.id,
    customerMessage: message_text,
    platform: 'instagram',
  })

  await supabaseAdmin.from('messages').insert([
    { conversation_id: conversation!.id, role: 'user', content: message_text },
    { conversation_id: conversation!.id, role: 'assistant', content: aiReply },
  ])

  await supabaseAdmin.from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', conversation!.id)

  return NextResponse.json({ reply: aiReply })
}
