import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTheses } from '@/hooks/use-thesis'
import { usePatients } from '@/hooks/use-patients'
import { usePatientParameters, useAddParameterEntries } from '@/hooks/use-parameters'
import { useParameters } from '@/hooks/use-parameters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { cn, formatDate } from '@/lib/utils'

export default function DataViewPage() {
  const [searchParams] = useSearchParams()
  const [selectedThesis, setSelectedThesis] = useState(searchParams.get('thesis') || '')
  const [selectedPatient, setSelectedPatient] = useState('')
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0])
  const [values, setValues] = useState<Record<string, string>>({})

  const { data: theses } = useTheses({ limit: 100 })
  const { data: patients } = usePatients(selectedThesis)
  const { data: paramDefs } = useParameters(selectedThesis)
  const { data: paramData } = usePatientParameters(selectedPatient)
  const addEntries = useAddParameterEntries()

  const handleSubmitData = async () => {
    const entries = Object.entries(values)
      .filter(([, v]) => v !== '')
      .map(([parameterId, value]) => ({ parameterId, value: +value, recordedDate: entryDate }))
    if (entries.length === 0) { toast.error('Enter at least one value'); return }
    try {
      await addEntries.mutateAsync({ patientId: selectedPatient, entries })
      toast.success('Data saved')
      setValues({})
    } catch { toast.error('Failed to save data') }
  }

  const getValueColor = (value: number, min: number, max: number) => {
    if (value >= min && value <= max) return 'text-green-600 bg-green-50'
    if (value < min * 0.8 || value > max * 1.2) return 'text-red-600 bg-red-50'
    return 'text-yellow-600 bg-yellow-50'
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Data View</h1>

      <div className="flex gap-4 flex-wrap">
        <Select value={selectedThesis} onValueChange={(v) => { setSelectedThesis(v); setSelectedPatient('') }}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Select thesis" /></SelectTrigger>
          <SelectContent>{theses?.data?.map((t) => <SelectItem key={t._id} value={t._id}>{t.title}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedPatient} onValueChange={setSelectedPatient}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Select patient" /></SelectTrigger>
          <SelectContent>{patients?.data?.map((p) => <SelectItem key={p._id} value={p._id}>{p.studyCode}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {selectedPatient && paramData && (
        <Card>
          <CardHeader><CardTitle>Comparative Table</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parameter</TableHead>
                  {paramData.dates.map((d) => <TableHead key={d}>{formatDate(d)}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paramData.parameters.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium whitespace-nowrap">{p.name} ({p.unit})</TableCell>
                    {paramData.dates.map((d) => {
                      const entry = paramData.entries[p.id]?.[d]
                      return (
                        <TableCell key={d}>
                          {entry ? (
                            <span className={cn('rounded px-2 py-0.5 text-sm', getValueColor(entry.value, p.normalMin, p.normalMax))}>
                              {entry.value} {entry.trend === 'up' ? '↑' : entry.trend === 'down' ? '↓' : '→'}
                            </span>
                          ) : '—'}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selectedPatient && paramDefs && (
        <Card>
          <CardHeader><CardTitle>Add Data Entry</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="w-48">
              <Label>Visit Date</Label>
              <Input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paramDefs.map((p) => (
                <div key={p._id} className="space-y-1">
                  <Label className="text-xs">{p.name} ({p.unit})</Label>
                  <Input
                    type="number"
                    placeholder={`${p.normalMin} - ${p.normalMax}`}
                    value={values[p._id] || ''}
                    onChange={(e) => setValues({ ...values, [p._id]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <Button onClick={handleSubmitData} disabled={addEntries.isPending}>
              {addEntries.isPending ? 'Saving...' : 'Save Data'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
