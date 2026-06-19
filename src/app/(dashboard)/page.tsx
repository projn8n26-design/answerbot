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
