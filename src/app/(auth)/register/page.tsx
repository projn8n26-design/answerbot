'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })
    if (authError || !authData.user) {
      setError(authError?.message || 'حدث خطأ في إنشاء الحساب')
      setLoading(false)
      return
    }

    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({ name: companyName })
      .select()
      .single()

    if (companyError || !company) {
      setError('حدث خطأ في إنشاء الشركة')
      setLoading(false)
      return
    }

    await supabase
      .from('users')
      .update({ company_id: company.id })
      .eq('id', authData.user.id)

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center text-2xl">إنشاء حساب جديد</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleRegister} className="space-y-4" dir="rtl">
          <div className="space-y-2">
            <Label htmlFor="company">اسم الشركة</Label>
            <Input id="company" value={companyName}
              onChange={e => setCompanyName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" value={email}
              onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">كلمة المرور</Label>
            <Input id="password" type="password" value={password}
              onChange={e => setPassword(e.target.value)} minLength={8} required />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </Button>
          <p className="text-center text-sm">
            لديك حساب؟{' '}
            <Link href="/login" className="text-blue-600 hover:underline">
              سجّل دخولك
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
