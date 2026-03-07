import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProforma, useUpdateProforma } from '@/hooks/use-thesis'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Check } from 'lucide-react'
import { toast } from 'sonner'
import type { DemographicField, ParameterDef, Timepoint, Investigation } from '@/types'

const STEPS = ['Study Details', 'Demographics', 'Criteria', 'Parameters', 'Timepoints', 'Investigations', 'Review']

const DEFAULT_DEMOGRAPHICS: DemographicField[] = [
  { fieldName: 'Age', fieldType: 'number', required: true },
  { fieldName: 'Gender', fieldType: 'dropdown', options: ['Male', 'Female', 'Other'], required: true },
  { fieldName: 'BMI', fieldType: 'number', required: false },
]

export default function ProformaWizardPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: proforma, isLoading } = useProforma(id!)
  const updateProforma = useUpdateProforma()

  const [step, setStep] = useState(0)
  const [demographics, setDemographics] = useState<DemographicField[]>(proforma?.demographics || DEFAULT_DEMOGRAPHICS)
  const [inclusionCriteria, setInclusionCriteria] = useState<string[]>(proforma?.inclusionCriteria || [])
  const [exclusionCriteria, setExclusionCriteria] = useState<string[]>(proforma?.exclusionCriteria || [])
  const [parameters, setParameters] = useState<ParameterDef[]>(proforma?.parameters || [])
  const [timepoints, setTimepoints] = useState<Timepoint[]>(proforma?.timepoints || [])
  const [investigations, setInvestigations] = useState<Investigation[]>(proforma?.investigations || [])
  const [newCriteria, setNewCriteria] = useState('')

  if (isLoading) return <Skeleton className="h-96" />

  const addParameter = () => {
    setParameters([...parameters, { name: '', unit: '', normalMin: 0, normalMax: 0, frequency: 'every_visit', category: 'primary', order: parameters.length + 1 }])
  }

  const addTimepoint = () => {
    setTimepoints([...timepoints, { label: '', daysFromEnrollment: 0, parameterIndices: [] }])
  }

  const handleSave = async (finalize = false) => {
    try {
      await updateProforma.mutateAsync({
        id: id!,
        data: { demographics, inclusionCriteria, exclusionCriteria, parameters, timepoints, investigations, isDraft: !finalize },
      })
      toast.success(finalize ? 'Proforma finalized!' : 'Draft saved')
      if (finalize) navigate(`/theses/${id}`)
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || 'Failed to save')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Study Proforma Wizard</h1>
        <Button variant="outline" onClick={() => handleSave(false)}>Save Draft</Button>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors ${
              i === step ? 'bg-primary text-primary-foreground' : i < step ? 'bg-green-100 text-green-800' : 'bg-muted text-muted-foreground'
            }`}
          >
            {i < step ? <Check className="h-3 w-3" /> : <span>{i + 1}</span>}
            <span className="hidden sm:inline">{s}</span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          {step === 0 && (
            <div className="space-y-4">
              <p className="text-muted-foreground">Review your thesis details. These are pre-filled from your thesis metadata.</p>
              <Button onClick={() => setStep(1)}>Continue to Demographics →</Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Demographics Template</CardTitle>
              <p className="text-sm text-muted-foreground">Select which demographic fields to collect during enrollment.</p>
              {demographics.map((d, i) => (
                <div key={i} className="flex items-center gap-4 rounded border p-3">
                  <Checkbox checked={d.required} onCheckedChange={(v) => {
                    const updated = [...demographics]; updated[i].required = !!v; setDemographics(updated)
                  }} />
                  <Input value={d.fieldName} onChange={(e) => {
                    const updated = [...demographics]; updated[i].fieldName = e.target.value; setDemographics(updated)
                  }} className="flex-1" />
                  <Select value={d.fieldType} onValueChange={(v) => {
                    const updated = [...demographics]; updated[i].fieldType = v as any; setDemographics(updated)
                  }}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="dropdown">Dropdown</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => setDemographics(demographics.filter((_, j) => j !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={() => setDemographics([...demographics, { fieldName: '', fieldType: 'text', required: false }])}>
                <Plus className="mr-2 h-4 w-4" /> Add Field
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Inclusion / Exclusion Criteria</CardTitle>
              <div className="space-y-3">
                <Label>Inclusion Criteria</Label>
                {inclusionCriteria.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <Badge variant="outline" className="flex-1 justify-start">{c}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => setInclusionCriteria(inclusionCriteria.filter((_, j) => j !== i))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input placeholder="Add criterion..." value={newCriteria} onChange={(e) => setNewCriteria(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && newCriteria) { setInclusionCriteria([...inclusionCriteria, newCriteria]); setNewCriteria('') } }} />
                  <Button onClick={() => { if (newCriteria) { setInclusionCriteria([...inclusionCriteria, newCriteria]); setNewCriteria('') } }}>Add</Button>
                </div>
              </div>
              <div className="space-y-3">
                <Label>Exclusion Criteria</Label>
                {exclusionCriteria.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <Badge variant="outline" className="flex-1 justify-start">{c}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => setExclusionCriteria(exclusionCriteria.filter((_, j) => j !== i))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input placeholder="Add exclusion..." onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.target as HTMLInputElement).value) {
                      setExclusionCriteria([...exclusionCriteria, (e.target as HTMLInputElement).value]);
                      (e.target as HTMLInputElement).value = ''
                    }
                  }} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Parameters / Variables</CardTitle>
              {parameters.map((p, i) => (
                <div key={i} className="grid grid-cols-6 gap-2 items-end rounded border p-3">
                  <div className="col-span-2">
                    <Label className="text-xs">Name</Label>
                    <Input value={p.name} onChange={(e) => { const u = [...parameters]; u[i].name = e.target.value; setParameters(u) }} />
                  </div>
                  <div>
                    <Label className="text-xs">Unit</Label>
                    <Input value={p.unit} onChange={(e) => { const u = [...parameters]; u[i].unit = e.target.value; setParameters(u) }} />
                  </div>
                  <div>
                    <Label className="text-xs">Min</Label>
                    <Input type="number" value={p.normalMin} onChange={(e) => { const u = [...parameters]; u[i].normalMin = +e.target.value; setParameters(u) }} />
                  </div>
                  <div>
                    <Label className="text-xs">Max</Label>
                    <Input type="number" value={p.normalMax} onChange={(e) => { const u = [...parameters]; u[i].normalMax = +e.target.value; setParameters(u) }} />
                  </div>
                  <div className="flex gap-1">
                    <Select value={p.category} onValueChange={(v) => { const u = [...parameters]; u[i].category = v as any; setParameters(u) }}>
                      <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">Primary</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                        <SelectItem value="safety">Safety</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={() => setParameters(parameters.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" onClick={addParameter}><Plus className="mr-2 h-4 w-4" /> Add Parameter</Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Timepoints / Visits</CardTitle>
              {timepoints.map((t, i) => (
                <div key={i} className="flex gap-4 items-end rounded border p-3">
                  <div className="flex-1">
                    <Label className="text-xs">Label</Label>
                    <Input value={t.label} onChange={(e) => { const u = [...timepoints]; u[i].label = e.target.value; setTimepoints(u) }} />
                  </div>
                  <div className="w-32">
                    <Label className="text-xs">Days from Enrollment</Label>
                    <Input type="number" value={t.daysFromEnrollment} onChange={(e) => { const u = [...timepoints]; u[i].daysFromEnrollment = +e.target.value; setTimepoints(u) }} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setTimepoints(timepoints.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" onClick={addTimepoint}><Plus className="mr-2 h-4 w-4" /> Add Timepoint</Button>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Investigations & Labs</CardTitle>
              {investigations.map((inv, i) => (
                <div key={i} className="flex gap-4 items-center rounded border p-3">
                  <Input value={inv.name} onChange={(e) => { const u = [...investigations]; u[i].name = e.target.value; setInvestigations(u) }} placeholder="e.g., CBC, LFT" className="flex-1" />
                  <Button variant="ghost" size="icon" onClick={() => setInvestigations(investigations.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" onClick={() => setInvestigations([...investigations, { name: '', timepointIndices: [] }])}>
                <Plus className="mr-2 h-4 w-4" /> Add Investigation
              </Button>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <CardTitle className="text-lg">Review & Confirm</CardTitle>
              <div className="space-y-3 text-sm">
                <p><strong>Demographics:</strong> {demographics.length} fields</p>
                <p><strong>Inclusion Criteria:</strong> {inclusionCriteria.length} items</p>
                <p><strong>Exclusion Criteria:</strong> {exclusionCriteria.length} items</p>
                <p><strong>Parameters:</strong> {parameters.length} defined</p>
                <p><strong>Timepoints:</strong> {timepoints.length} visits</p>
                <p><strong>Investigations:</strong> {investigations.length} tests</p>
              </div>
              <div className="flex gap-4 pt-4">
                <Button onClick={() => handleSave(true)} disabled={updateProforma.isPending}>Finalize Proforma</Button>
                <Button variant="outline" onClick={() => handleSave(false)}>Save as Draft</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>← Previous</Button>
        <Button disabled={step === STEPS.length - 1} onClick={() => setStep(s => s + 1)}>Next →</Button>
      </div>
    </div>
  )
}
