# AnswerBot — Plan 1: Foundation (Supabase + Next.js + Auth)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** إنشاء قاعدة البيانات الكاملة في Supabase مع سياسات RLS، وتهيئة مشروع Next.js مع نظام المصادقة، وعرض لوحة تحكم بيضاء جاهزة للبناء عليها.

**Architecture:** Supabase يوفر PostgreSQL + Auth + RLS لعزل بيانات كل شركة. Next.js 14 (App Router) يتصل بـ Supabase مباشرة عبر `@supabase/ssr`. كل شركة لها `company_id` على كل جدول، و RLS تمنع أي وصول عبر الشركات.

**Tech Stack:** Next.js 14, Supabase (PostgreSQL + Auth + RLS), Tailwind CSS, shadcn/ui, TypeScript, Supabase CLI

---

## File Structure

```
answerbot/
├── supabase/
│   ├── migrations/
│   │   ├── 001_companies.sql
│   │   ├── 002_users.sql
│   │   ├── 003_knowledge.sql
│   │   ├── 004_customers.sql
│   │   ├── 005_conversations.sql
│   │   ├── 006_messages.sql
│   │   └── 007_appointments.sql
│   └── seed.sql
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx          ← Overview placeholder
│   │   ├── layout.tsx
│   │   └── page.tsx              ← redirect to /login or /dashboard
│   ├── components/
│   │   ├── ui/                   ← shadcn components
│   │   └── layout/
│   │       ├── Sidebar.tsx
│   │       └── DashboardShell.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts         ← browser client
│   │   │   ├── server.ts         ← server client (SSR)
│   │   │   └── middleware.ts
│   │   └── types.ts              ← Database types
│   └── middleware.ts
├── .env.local
└── package.json
```

---

## Task 1: تهيئة مشروع Next.js

**Files:**
- Create: `package.json`, `tailwind.config.ts`, `tsconfig.json`, `src/app/layout.tsx`

- [ ] **Step 1: إنشاء مشروع Next.js**

```bash
cd C:\Users\hassn\Documents\antigravity\answerbot
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

Expected: مشروع Next.js جاهز في مجلد answerbot

- [ ] **Step 2: تثبيت المكتبات**

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install -D supabase
npx shadcn@latest init
```

عند سؤال shadcn اختر: Default style, Slate color, yes for CSS variables

- [ ] **Step 3: تثبيت مكونات shadcn الأساسية**

```bash
npx shadcn@latest add button input label card badge avatar sidebar navigation-menu separator skeleton toast
```

- [ ] **Step 4: إنشاء ملف المتغيرات البيئية**

أنشئ `.env.local` في جذر المشروع:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: تهيئة مشروع Next.js مع Tailwind و shadcn"
```

---

## Task 2: إعداد Supabase CLI والمشروع

**Files:**
- Create: `supabase/config.toml`

- [ ] **Step 1: ربط المشروع بـ Supabase**

```bash
npx supabase login
npx supabase init
npx supabase link --project-ref YOUR_PROJECT_REF
```

احصل على `project-ref` من URL مشروعك في Supabase Dashboard: `https://supabase.com/dashboard/project/YOUR_PROJECT_REF`

- [ ] **Step 2: التحقق من الاتصال**

```bash
npx supabase db pull
```

Expected: رسالة نجاح وجلب schema الحالي

---

## Task 3: Migration 001 — جدول companies

**Files:**
- Create: `supabase/migrations/001_companies.sql`

- [ ] **Step 1: إنشاء ملف الـ migration**

```sql
-- supabase/migrations/001_companies.sql

create type plan_type as enum ('basic', 'pro', 'enterprise');

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan plan_type not null default 'basic',
  whatsapp_phone_id text unique,
  instagram_page_id text unique,
  business_hours jsonb default '{
    "saturday":  {"open": "09:00", "close": "17:00", "active": true},
    "sunday":    {"open": "09:00", "close": "17:00", "active": true},
    "monday":    {"open": "09:00", "close": "17:00", "active": true},
    "tuesday":   {"open": "09:00", "close": "17:00", "active": true},
    "wednesday": {"open": "09:00", "close": "17:00", "active": true},
    "thursday":  {"open": "09:00", "close": "17:00", "active": false},
    "friday":    {"open": "09:00", "close": "17:00", "active": false}
  }'::jsonb,
  ai_personality text default 'أنت مساعد ودود ومحترف. ردّ باللغة التي يكتب بها العميل.',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- RLS
alter table companies enable row level security;

-- المستخدمون يرون شركتهم فقط (يُكمل بعد جدول users)
```

- [ ] **Step 2: تطبيق الـ migration**

```bash
npx supabase db push
```

Expected: `companies` table created successfully

- [ ] **Step 3: التحقق من الجدول**

اذهب لـ Supabase Dashboard → Table Editor → تأكد وجود جدول `companies`

---

## Task 4: Migration 002 — جدول users والمصادقة

**Files:**
- Create: `supabase/migrations/002_users.sql`

- [ ] **Step 1: إنشاء جدول users**

```sql
-- supabase/migrations/002_users.sql

create type user_role as enum ('owner', 'staff', 'super_admin');

create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  company_id uuid references companies(id) on delete set null,
  role user_role not null default 'owner',
  plan_expires_at timestamptz,
  created_at timestamptz default now()
);

alter table users enable row level security;

-- المستخدم يرى نفسه فقط
create policy "users_select_own" on users
  for select using (auth.uid() = id);

-- المستخدم يعدّل نفسه فقط
create policy "users_update_own" on users
  for update using (auth.uid() = id);

-- Super Admin يرى الكل
create policy "super_admin_all" on users
  for all using (
    exists (
      select 1 from users u
      where u.id = auth.uid() and u.role = 'super_admin'
    )
  );

-- RLS على companies: المستخدم يرى شركته فقط
create policy "companies_select_own" on companies
  for select using (
    id in (select company_id from users where id = auth.uid())
  );

create policy "companies_update_own" on companies
  for update using (
    id in (select company_id from users where id = auth.uid() and role = 'owner')
  );

create policy "super_admin_companies_all" on companies
  for all using (
    exists (
      select 1 from users u
      where u.id = auth.uid() and u.role = 'super_admin'
    )
  );

-- Function: إنشاء user record تلقائياً عند التسجيل
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
```

- [ ] **Step 2: تطبيق الـ migration**

```bash
npx supabase db push
```

Expected: جدول `users` + policies + trigger

---

## Task 5: Migrations 003-007 — باقي الجداول

**Files:**
- Create: `supabase/migrations/003_knowledge.sql` through `007_appointments.sql`

- [ ] **Step 1: إنشاء migration 003 — company_knowledge**

```sql
-- supabase/migrations/003_knowledge.sql

create type knowledge_type as enum ('service', 'product', 'faq', 'policy', 'location', 'contact');

create table company_knowledge (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  type knowledge_type not null,
  title text not null,
  description text,
  price numeric(10,2),
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table company_knowledge enable row level security;

create policy "knowledge_company_access" on company_knowledge
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_knowledge_company on company_knowledge(company_id, is_active);
```

- [ ] **Step 2: إنشاء migration 004 — customers**

```sql
-- supabase/migrations/004_customers.sql

create type platform_type as enum ('whatsapp', 'instagram');

create table customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text,
  phone text,
  platform_id text,
  platform platform_type,
  created_at timestamptz default now(),
  unique(company_id, platform_id, platform)
);

alter table customers enable row level security;

create policy "customers_company_access" on customers
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_customers_company on customers(company_id);
create index idx_customers_platform on customers(company_id, platform_id, platform);
```

- [ ] **Step 3: إنشاء migration 005 — conversations**

```sql
-- supabase/migrations/005_conversations.sql

create type conversation_status as enum ('active', 'needs_human', 'resolved');

create table conversations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  platform platform_type not null,
  status conversation_status default 'active',
  last_message_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table conversations enable row level security;

create policy "conversations_company_access" on conversations
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_conversations_company on conversations(company_id, status, last_message_at desc);
```

- [ ] **Step 4: إنشاء migration 006 — messages**

```sql
-- supabase/migrations/006_messages.sql

create type message_role as enum ('user', 'assistant');

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  role message_role not null,
  content text not null,
  platform_message_id text,
  created_at timestamptz default now()
);

alter table messages enable row level security;

create policy "messages_via_conversation" on messages
  for all using (
    conversation_id in (
      select id from conversations
      where company_id in (select company_id from users where id = auth.uid())
    )
  );

create index idx_messages_conversation on messages(conversation_id, created_at asc);
```

- [ ] **Step 5: إنشاء migration 007 — appointments**

```sql
-- supabase/migrations/007_appointments.sql

create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');

create table appointments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  knowledge_id uuid references company_knowledge(id) on delete set null,
  customer_name text not null,
  customer_phone text,
  scheduled_at timestamptz not null,
  status appointment_status default 'pending',
  notes text,
  created_at timestamptz default now()
);

alter table appointments enable row level security;

create policy "appointments_company_access" on appointments
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_appointments_company on appointments(company_id, scheduled_at asc);
create index idx_appointments_status on appointments(company_id, status);
```

- [ ] **Step 6: تطبيق جميع الـ migrations**

```bash
npx supabase db push
```

Expected: 5 migrations applied successfully

- [ ] **Step 7: Commit**

```bash
git add supabase/
git commit -m "feat: Supabase schema كامل مع RLS لجميع الجداول"
```

---

## Task 6: Supabase Client في Next.js

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/types.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: إنشاء types من Supabase**

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF > src/lib/types.ts
```

- [ ] **Step 2: إنشاء browser client**

```typescript
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 3: إنشاء server client**

```typescript
// src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 4: إنشاء middleware لحماية الصفحات**

```typescript
// src/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const pathname = request.nextUrl.pathname

  // غير مسجّل يحاول الوصول للـ dashboard → redirect لـ login
  if (!user && pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // مسجّل يحاول الوصول لـ login/register → redirect للـ dashboard
  if (user && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/ src/middleware.ts
git commit -m "feat: Supabase client setup مع middleware للحماية"
```

---

## Task 7: صفحات المصادقة (Login + Register)

**Files:**
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`
- Create: `src/app/(auth)/layout.tsx`

- [ ] **Step 1: إنشاء layout للـ auth**

```typescript
// src/app/(auth)/layout.tsx
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: إنشاء صفحة Login**

```typescript
// src/app/(auth)/login/page.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center text-2xl">تسجيل الدخول</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4" dir="rtl">
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" value={email}
              onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">كلمة المرور</Label>
            <Input id="password" type="password" value={password}
              onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'جاري الدخول...' : 'دخول'}
          </Button>
          <p className="text-center text-sm">
            ليس لديك حساب؟{' '}
            <Link href="/register" className="text-blue-600 hover:underline">
              سجّل الآن
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3: إنشاء صفحة Register**

```typescript
// src/app/(auth)/register/page.tsx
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

    // 1. إنشاء حساب Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })
    if (authError || !authData.user) {
      setError(authError?.message || 'حدث خطأ في إنشاء الحساب')
      setLoading(false)
      return
    }

    // 2. إنشاء شركة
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

    // 3. ربط المستخدم بالشركة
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
```

- [ ] **Step 4: اختبار المصادقة يدوياً**

```bash
npm run dev
```

1. افتح `http://localhost:3000` — يجب أن يُعيد توجيهك لـ `/login`
2. اذهب لـ `/register` — أنشئ حساباً بشركة تجريبية
3. تأكد من وجود المستخدم في Supabase Dashboard → Authentication → Users
4. تأكد من وجود شركة في Table Editor → companies
5. سجّل دخولك — يجب أن تُوجَّه لـ `/dashboard`

- [ ] **Step 5: Commit**

```bash
git add src/app/
git commit -m "feat: صفحات Login و Register مع Supabase Auth"
```

---

## Task 8: Dashboard Shell (Layout + Sidebar)

**Files:**
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/components/layout/DashboardShell.tsx`
- Create: `src/app/(dashboard)/layout.tsx`
- Create: `src/app/(dashboard)/page.tsx`
- Create: `src/app/page.tsx`

- [ ] **Step 1: إنشاء Sidebar**

```typescript
// src/components/layout/Sidebar.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, MessageSquare, Calendar,
  BookOpen, Settings, CreditCard, LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/dashboard',               label: 'الرئيسية',     icon: LayoutDashboard },
  { href: '/dashboard/conversations', label: 'المحادثات',    icon: MessageSquare },
  { href: '/dashboard/appointments',  label: 'المواعيد',     icon: Calendar },
  { href: '/dashboard/knowledge',     label: 'قاعدة المعرفة', icon: BookOpen },
  { href: '/dashboard/settings',      label: 'الإعدادات',    icon: Settings },
  { href: '/dashboard/billing',       label: 'الاشتراك',     icon: CreditCard },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 bg-white border-l flex flex-col h-screen sticky top-0" dir="rtl">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-blue-600">AnswerBot</h1>
        <p className="text-xs text-gray-500 mt-1">منصة الرد الذكي</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t">
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 w-full transition-colors">
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: إنشاء DashboardShell**

```typescript
// src/components/layout/DashboardShell.tsx
import { Sidebar } from './Sidebar'

interface DashboardShellProps {
  children: React.ReactNode
  title: string
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen bg-gray-50" dir="rtl">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{title}</h1>
        {children}
      </main>
    </div>
  )
}
```

- [ ] **Step 3: إنشاء Dashboard Layout**

```typescript
// src/app/(dashboard)/layout.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return <>{children}</>
}
```

- [ ] **Step 4: إنشاء صفحة Overview مؤقتة**

```typescript
// src/app/(dashboard)/page.tsx
import { DashboardShell } from '@/components/layout/DashboardShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <DashboardShell title="لوحة التحكم">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['رسائل اليوم', 'محادثات نشطة', 'مواعيد هذا الأسبوع', 'عملاء جدد'].map(title => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-500">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">—</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-8 text-center text-gray-400">
        <p>سيتم ملء المؤشرات في الخطة القادمة</p>
      </div>
    </DashboardShell>
  )
}
```

- [ ] **Step 5: صفحة الجذر تُعيد توجيه**

```typescript
// src/app/page.tsx
import { redirect } from 'next/navigation'
export default function Home() {
  redirect('/dashboard')
}
```

- [ ] **Step 6: تثبيت lucide-react**

```bash
npm install lucide-react
```

- [ ] **Step 7: اختبار الـ Dashboard يدوياً**

```bash
npm run dev
```

1. تأكد ظهور الـ Sidebar مع الروابط
2. تأكد أن غير المسجّل يُعاد توجيهه لـ `/login`
3. تأكد أن المسجّل يرى لوحة التحكم

- [ ] **Step 8: Commit**

```bash
git add src/
git commit -m "feat: Dashboard shell مع Sidebar ونظام routing كامل"
```

---

## Task 9: Seed البيانات التجريبية

**Files:**
- Create: `supabase/seed.sql`

- [ ] **Step 1: إنشاء seed للاختبار**

```sql
-- supabase/seed.sql
-- بيانات تجريبية للتطوير فقط

-- شركة تجريبية 1: عيادة طبية
insert into companies (id, name, plan, whatsapp_phone_id, instagram_page_id, ai_personality)
values (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'عيادة الدكتور أحمد',
  'pro',
  '1234567890',
  '9876543210',
  'أنت مساعد عيادة الدكتور أحمد. ردّ بأسلوب مهني ومطمئن. أعطِ الأولوية للاستفسارات الطبية العاجلة.'
);

-- خدمات العيادة
insert into company_knowledge (company_id, type, title, description, price) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'service', 'كشف عام', 'فحص طبي شامل', 150),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'service', 'استشارة متخصصة', 'استشارة مع الدكتور أحمد', 250),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'faq', 'أوقات العمل', 'السبت - الأربعاء: 9 صباحاً - 5 مساءً', null),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'location', 'الموقع', 'شارع الملك فهد، برج المملكة، الدور 5', null);

-- شركة تجريبية 2: صالون تجميل
insert into companies (id, name, plan, whatsapp_phone_id, ai_personality)
values (
  'b2c3d4e5-f6a7-8901-bcde-f12345678901',
  'صالون نور',
  'basic',
  '0987654321',
  'أنت مساعدة صالون نور للتجميل. ردّي بأسلوب ودود ومتحمس. ساعدي في حجز المواعيد والاستفسار عن الخدمات.'
);

insert into company_knowledge (company_id, type, title, description, price) values
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'service', 'قصة شعر', 'قصة وتسريح كامل', 80),
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'service', 'صبغة شعر', 'صبغة شاملة مع مواد عالية الجودة', 200),
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'service', 'مانيكير وباديكير', 'عناية كاملة بالأظافر', 120);
```

- [ ] **Step 2: تطبيق الـ seed**

```bash
npx supabase db reset --linked
```

أو مباشرة في Supabase Dashboard → SQL Editor → الصق الـ seed وشغّله

- [ ] **Step 3: Commit النهائي للخطة 1**

```bash
git add -A
git commit -m "feat: اكتمال الخطة 1 - Foundation جاهز للبناء عليه"
git push origin master
```

---

## التحقق النهائي من الخطة 1

قبل الانتقال لخطة 2، تأكد من:

- [ ] `npm run dev` يعمل بدون أخطاء
- [ ] `/login` يظهر بشكل صحيح
- [ ] `/register` ينشئ شركة ومستخدماً في Supabase
- [ ] المستخدم المسجّل يرى `/dashboard` مع Sidebar
- [ ] غير المسجّل يُعاد توجيهه لـ `/login`
- [ ] جميع الجداول السبعة موجودة في Supabase مع RLS مفعّل
- [ ] `npx supabase db push` يعمل بنجاح

---

## الخطوة التالية

**Plan 2:** n8n AI Core — إعداد n8n على VPS + Webhook WhatsApp + Webhook Instagram + Claude API workflow
