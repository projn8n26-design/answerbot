import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { email, password, companyName } = await request.json()
  console.log('>>> Register attempt:', email, companyName)

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password })
  console.log('>>> signUp result:', JSON.stringify({ user: authData?.user?.id, error: authError }))

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  if (!authData.user) {
    return NextResponse.json({ error: 'الإيميل مستخدم مسبقاً — جرّب إيميلاً آخر' }, { status: 400 })
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data: company, error: companyError } = await supabaseAdmin
    .from('companies')
    .insert({ name: companyName })
    .select()
    .single()

  console.log('>>> company result:', JSON.stringify({ company: company?.id, error: companyError }))

  if (companyError || !company) {
    return NextResponse.json({ error: companyError?.message || 'خطأ في إنشاء الشركة' }, { status: 400 })
  }

  const { error: updateError } = await supabaseAdmin
    .from('users')
    .update({ company_id: company.id })
    .eq('id', authData.user.id)

  console.log('>>> update user result:', JSON.stringify({ error: updateError }))

  return NextResponse.json({ success: true })
}
