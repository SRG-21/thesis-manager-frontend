import { useParams } from 'react-router-dom'
import { usePublicForm, useSubmitPublicForm } from '@/hooks/use-forms'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { CheckCircle } from 'lucide-react'

export default function PublicFormPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isLoading, error } = usePublicForm(token!)
  const submitForm = useSubmitPublicForm()
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [submitted, setSubmitted] = useState(false)

  if (isLoading) return <div className="flex min-h-screen items-center justify-center"><Skeleton className="h-96 w-full max-w-lg" /></div>

  if (error) {
    const status = (error as any)?.response?.status
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="max-w-md text-center">
          <CardContent className="pt-6">
            <p className="text-lg font-medium">{status === 410 ? 'This form link has expired' : 'Form not found'}</p>
            <p className="text-sm text-muted-foreground mt-2">Please contact your doctor for a new link.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="max-w-md text-center">
          <CardContent className="pt-6 space-y-4">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="text-xl font-semibold">Form Submitted Successfully</h2>
            <p className="text-muted-foreground">Thank you for completing the form. You may close this page.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { formTemplate, patient, timepoint } = data || {}

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await submitForm.mutateAsync({ token: token!, data: values })
      setSubmitted(true)
    } catch { alert('Failed to submit form. Please try again.') }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>{formTemplate?.title}</CardTitle>
          <CardDescription>Patient: {patient?.studyCode} • Timepoint: {timepoint}</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {formTemplate?.fields?.map((field: any) => (
              <div key={field.id} className="space-y-2">
                <Label>{field.label} {field.required && <span className="text-destructive">*</span>}</Label>
                {field.type === 'text' && <Input required={field.required} onChange={(e) => setValues({ ...values, [field.id]: e.target.value })} />}
                {field.type === 'number' && <Input type="number" required={field.required} onChange={(e) => setValues({ ...values, [field.id]: +e.target.value })} />}
                {field.type === 'date' && <Input type="date" required={field.required} onChange={(e) => setValues({ ...values, [field.id]: e.target.value })} />}
                {field.type === 'dropdown' && (
                  <Select onValueChange={(v) => setValues({ ...values, [field.id]: v })}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>{field.options?.map((o: string) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                  </Select>
                )}
                {field.type === 'checkbox' && (
                  <Checkbox onCheckedChange={(v) => setValues({ ...values, [field.id]: !!v })} />
                )}
                {field.type === 'scale' && (
                  <Input type="range" min={field.min || 0} max={field.max || 10} onChange={(e) => setValues({ ...values, [field.id]: +e.target.value })} />
                )}
              </div>
            ))}
          </CardContent>
          <div className="p-6 pt-0">
            <Button type="submit" className="w-full" disabled={submitForm.isPending}>
              {submitForm.isPending ? 'Submitting...' : 'Submit Form'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
