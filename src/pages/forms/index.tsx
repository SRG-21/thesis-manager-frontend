import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTheses } from '@/hooks/use-thesis'
import { useForms, useCreateForm } from '@/hooks/use-forms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { toast } from 'sonner'
import type { FormField } from '@/types'
import { formatDate } from '@/lib/utils'

export default function FormsPage() {
  const [searchParams] = useSearchParams()
  const [selectedThesis, setSelectedThesis] = useState(searchParams.get('thesis') || '')
  const [createOpen, setCreateOpen] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [fields, setFields] = useState<FormField[]>([])

  const { data: theses } = useTheses({ limit: 100 })
  const { data: forms, isLoading } = useForms(selectedThesis)
  const createForm = useCreateForm()

  const addField = () => {
    setFields([...fields, { id: crypto.randomUUID(), type: 'text', label: '', required: false }])
  }

  const handleCreate = async () => {
    if (!formTitle || fields.length === 0) { toast.error('Title and at least one field required'); return }
    try {
      await createForm.mutateAsync({ thesisId: selectedThesis, data: { title: formTitle, fields } })
      toast.success('Form created')
      setCreateOpen(false)
      setFormTitle('')
      setFields([])
    } catch { toast.error('Failed to create form') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Form Templates</h1>
        {selectedThesis && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Create Form</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create Form Template</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Form Title</Label>
                  <Input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Follow-up Form" />
                </div>
                <Label>Fields</Label>
                {fields.map((field, i) => (
                  <div key={field.id} className="flex gap-2 items-end rounded border p-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    <div className="flex-1 space-y-1">
                      <Input value={field.label} placeholder="Field label" onChange={(e) => {
                        const u = [...fields]; u[i].label = e.target.value; setFields(u)
                      }} />
                    </div>
                    <Select value={field.type} onValueChange={(v) => { const u = [...fields]; u[i].type = v as any; setFields(u) }}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="dropdown">Dropdown</SelectItem>
                        <SelectItem value="checkbox">Checkbox</SelectItem>
                        <SelectItem value="scale">Scale</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={field.required} onCheckedChange={(v) => { const u = [...fields]; u[i].required = !!v; setFields(u) }} />
                      <span className="text-xs">Req</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setFields(fields.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                <Button variant="outline" onClick={addField}><Plus className="mr-2 h-4 w-4" /> Add Field</Button>
              </div>
              <Button onClick={handleCreate} disabled={createForm.isPending}>Create Form</Button>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Select value={selectedThesis} onValueChange={setSelectedThesis}>
        <SelectTrigger className="w-64"><SelectValue placeholder="Select thesis" /></SelectTrigger>
        <SelectContent>{theses?.data?.map((t) => <SelectItem key={t._id} value={t._id}>{t.title}</SelectItem>)}</SelectContent>
      </Select>

      {!selectedThesis ? (
        <Card className="p-12 text-center"><p className="text-muted-foreground">Select a thesis to view forms</p></Card>
      ) : isLoading ? (
        <Skeleton className="h-48" />
      ) : forms && forms.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <Card key={form._id}>
              <CardHeader><CardTitle className="text-base">{form.title}</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>{form.fields.length} fields</p>
                <p>Created {formatDate(form.createdAt)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center"><p className="text-muted-foreground">No forms created yet</p></Card>
      )}
    </div>
  )
}
