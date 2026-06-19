-- بيانات تجريبية للتطوير فقط

insert into companies (id, name, plan, whatsapp_phone_id, instagram_page_id, ai_personality)
values (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'عيادة الدكتور أحمد',
  'pro',
  '1234567890',
  '9876543210',
  'أنت مساعد عيادة الدكتور أحمد. ردّ بأسلوب مهني ومطمئن. أعطِ الأولوية للاستفسارات الطبية العاجلة.'
);

insert into company_knowledge (company_id, type, title, description, price) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'service', 'كشف عام', 'فحص طبي شامل', 150),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'service', 'استشارة متخصصة', 'استشارة مع الدكتور أحمد', 250),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'faq', 'أوقات العمل', 'السبت - الأربعاء: 9 صباحاً - 5 مساءً', null),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'location', 'الموقع', 'شارع الملك فهد، برج المملكة، الدور 5', null);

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
