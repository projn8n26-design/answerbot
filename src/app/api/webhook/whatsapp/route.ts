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
  const { phone_number_id, from, message_text, customer_name } = body

  if (!phone_number_id || !from || !message_text) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const { data: company } = await supabaseAdmin
    .from('companies')
    .select('id')
    .eq('whatsapp_phone_id', phone_number_id)
    .single()

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 })
  }

  let { data: customer } = await supabaseAdmin
    .from('customers')
    .select('id')
    .eq('company_id', company.id)
    .eq('platform_id', from)
    .eq('platform', 'whatsapp')
    .single()

  if (!customer) {
    const { data: newCustomer } = await supabaseAdmin
      .from('customers')
      .insert({ company_id: company.id, name: customer_name || from, phone: from, platform_id: from, platform: 'whatsapp' })
      .select('id')
      .single()
    customer = newCustomer
  }

  let { data: conversation } = await supabaseAdmin
    .from('conversations')
    .select('id')
    .eq('company_id', company.id)
    .eq('customer_id', customer!.id)
    .eq('platform', 'whatsapp')
    .eq('status', 'active')
    .single()

  if (!conversation) {
    const { data: newConv } = await supabaseAdmin
      .from('conversations')
      .insert({ company_id: company.id, customer_id: customer!.id, platform: 'whatsapp' })
      .select('id')
      .single()
    conversation = newConv
  }

  const aiReply = await generateAIResponse({
    companyId: company.id,
    customerId: customer!.id,
    conversationId: conversation!.id,
    customerMessage: message_text,
    platform: 'whatsapp',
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
