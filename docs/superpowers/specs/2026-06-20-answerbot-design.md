# منصة الرد الآلي الذكية وإدارة العملاء — AnswerBot
**تاريخ:** 2026-06-20  
**الحالة:** معتمد

---

## 1. نظرة عامة

منصة SaaS تعتمد على الذكاء الاصطناعي لإدارة محادثات الشركات مع عملائها عبر WhatsApp Business وInstagram Messenger بشكل آلي على مدار الساعة. تخدم المنصة 50+ شركة من خلال نظام multi-tenant، لكل شركة بيانات ومحادثات ومواعيد مستقلة تماماً.

---

## 2. نموذج الربح

**SaaS شهري** بثلاث خطط:

| الخطة | القناة | الرسائل/شهر | المميزات |
|-------|--------|-------------|----------|
| Basic | واحدة (WA أو IG) | 500 | مواعيد أساسية، مؤشرات أساسية |
| Pro | WA + IG | 3,000 | مواعيد كاملة، كل المؤشرات، إشعارات WA |
| Enterprise | WA + IG | غير محدود | تخصيص AI كامل، تقارير متقدمة، مدير حساب |

---

## 3. البنية المعمارية

```
العميل (WhatsApp / Instagram)
         ↓
   Webhook → n8n (self-hosted)
         ↓
  تحديد الشركة (phone_number_id / instagram_page_id)
         ↓
  سحب بيانات الشركة من Supabase
         ↓
  بناء System Prompt ديناميكي
         ↓
  Claude API (claude-sonnet-4-6)
         ↓
  تحليل الرد: موعد؟ / تدخل بشري؟ / رد عادي؟
         ↓
  إرسال الرد + حفظ المحادثة في Supabase
         ↓
  إشعار صاحب الشركة (إن لزم)
```

**لوحة التحكم:** Next.js يتصل بـ Supabase مباشرة عبر RLS.

---

## 4. Tech Stack

| الطبقة | الأداة |
|--------|--------|
| أتمتة وتكاملات | n8n (self-hosted على VPS Hetzner) |
| قاعدة البيانات والمصادقة | Supabase (PostgreSQL + Auth + RLS + Realtime) |
| الذكاء الاصطناعي | Claude API — claude-sonnet-4-6 |
| لوحة التحكم | Next.js 14 + Tailwind CSS + shadcn/ui |
| استضافة الفرونت | Vercel |
| البريد الإلكتروني | Resend |
| WhatsApp | WhatsApp Business API (Meta) |
| Instagram | Instagram Graph API (Meta) |

---

## 5. نموذج البيانات (Supabase)

```sql
companies
  id, name, plan, whatsapp_phone_id, instagram_page_id,
  business_hours (JSON), ai_personality, created_at

company_knowledge
  id, company_id, type (service/product/faq/policy/location),
  title, description, price, is_active

appointments
  id, company_id, customer_id, service_id,
  datetime, status (pending/confirmed/cancelled), notes

conversations
  id, company_id, customer_id, platform (whatsapp/instagram),
  status (active/needs_human/resolved), last_message_at

messages
  id, conversation_id, role (user/assistant),
  content, timestamp, platform_message_id

customers
  id, company_id, name, phone, platform_id, created_at

users
  id, email, company_id, role (owner/staff),
  plan_expires_at
```

**عزل البيانات:** كل جدول يحتوي `company_id` + Supabase RLS يمنع أي تسريب بين الشركات.

---

## 6. تدفق n8n

### Workflow رئيسي (كل رسالة واردة)
1. Webhook يستقبل الرسالة من WhatsApp أو Instagram
2. تحديد الشركة من `phone_number_id` أو `instagram_page_id`
3. سحب أو إنشاء العميل في Supabase
4. سحب آخر 10 رسائل للمحادثة (context)
5. بناء System Prompt ديناميكي من `company_knowledge`
6. إرسال لـ Claude API مع تاريخ المحادثة
7. تحليل الرد:
   - طلب موعد → Workflow فرعي للمواعيد
   - يحتاج موظف → تغيير status + إشعار فوري
   - رد عادي → إرسال مباشر
8. إرسال الرد للعميل
9. حفظ الرسالة في Supabase

### Workflow المواعيد (فرعي)
1. Claude يستخرج: الخدمة + التاريخ المطلوب
2. سحب المواعيد المتاحة من Supabase
3. عرض 3 أوقات للعميل
4. العميل يختار
5. حجز الموعد + إرسال تأكيد للعميل
6. إشعار فوري لصاحب الشركة

---

## 7. لوحة التحكم

### صفحات الشركة
```
/dashboard
├── / (Overview + المؤشرات)
├── /conversations (المحادثات + رد يدوي)
├── /appointments (تقويم المواعيد)
├── /knowledge (الخدمات / المنتجات / FAQ / السياسات)
├── /settings (بيانات الشركة + ربط Meta + نبرة AI)
└── /billing (الخطة + الفواتير)
```

### صفحات Super Admin
```
/admin
├── قائمة جميع الشركات + حالة الاشتراك
├── إحصائيات المنصة الكاملة
├── تفعيل / إيقاف شركة
└── إدارة الخطط والأسعار
```

---

## 8. المؤشرات (KPIs)

### مؤشرات فورية
- عدد الرسائل اليوم
- المحادثات النشطة الآن
- متوسط وقت الرد (ثواني)
- محادثات تنتظر موظف

### مؤشرات الأداء الأسبوعية/الشهرية
- إجمالي المحادثات
- نسبة الردود الآلية vs. اليدوية
- نسبة تحويل المحادثات لمواعيد
- نسبة تحويل المحادثات لمبيعات
- عدد العملاء الجدد
- معدل الاحتفاظ بالعملاء

### مؤشرات المواعيد
- مواعيد محجوزة / ملغاة / مكتملة هذا الأسبوع
- نسبة الحجز من المحادثات

### مؤشرات القناة
- WhatsApp vs. Instagram (حجم الرسائل)
- أوقات الذروة

### مؤشرات الذكاء الاصطناعي
- نسبة الأسئلة التي أجاب عليها AI بدون تدخل
- أكثر الأسئلة تكراراً
- جودة الردود

### مؤشرات Super Admin
- عدد الشركات النشطة / المنتهية
- إيرادات الشهر الحالي
- معدل الـ Churn
- إجمالي الرسائل المعالجة على المنصة

---

## 9. الإشعارات

### قنوات الإشعار لصاحب الشركة
| القناة | متى |
|--------|-----|
| WhatsApp | موعد جديد، محادثة تحتاج موظف، عميل جديد، طلب عرض سعر |
| Email | تقرير يومي، تقرير أسبوعي، تنبيه انتهاء اشتراك |
| In-App | Badge + إشعارات فورية داخل لوحة التحكم |

### قواعد ذكية
- لا إشعارات بين 11 مساءً و7 صباحاً (قابل للتخصيص)
- تجميع الإشعارات لتجنب الفيضان
- أولوية: تدخل بشري > موعد > عميل > تقرير

---

## 10. حالات خارج النطاق (MVP)

- دفع إلكتروني داخل المحادثة
- تطبيق موبايل
- تكامل مع CRM خارجي
- دعم قنوات أخرى (Telegram، TikTok)
- تحليل المشاعر (Sentiment Analysis)
