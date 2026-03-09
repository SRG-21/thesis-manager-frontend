import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTheses } from '@/hooks/use-thesis'
import { usePatients } from '@/hooks/use-patients'
import { usePatientChart, useParameters } from '@/hooks/use-parameters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#00c49f']

export default function ChartsPage() {
  const [searchParams] = useSearchParams()
  const [selectedThesis, setSelectedThesis] = useState(searchParams.get('thesis') || '')
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedParams, setSelectedParams] = useState<string[]>([])

  const { data: theses } = useTheses({ limit: 100 })
  const { data: patients } = usePatients(selectedThesis)
  const { data: paramDefs } = useParameters(selectedThesis)
  const { data: chartData } = usePatientChart(selectedPatient, selectedParams)

  const toggleParam = (id: string) => {
    setSelectedParams((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Charts & Visualization</h1>

      <div className="flex gap-4 flex-wrap">
        <Select value={selectedThesis} onValueChange={(v) => { setSelectedThesis(v); setSelectedPatient(''); setSelectedParams([]) }}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Select thesis" /></SelectTrigger>
          <SelectContent>{theses?.data?.map((t) => <SelectItem key={t._id} value={t._id}>{t.title}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedPatient} onValueChange={setSelectedPatient}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Select patient" /></SelectTrigger>
          <SelectContent>{patients?.data?.map((p) => <SelectItem key={p._id} value={p._id}>{p.studyCode}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {selectedThesis && paramDefs && (
        <Card>
          <CardHeader><CardTitle className="text-base">Select Parameters</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            {paramDefs.map((p) => (
              <div key={p._id} className="flex items-center gap-2">
                <Checkbox checked={selectedParams.includes(p._id)} onCheckedChange={() => toggleParam(p._id)} />
                <Label className="text-sm">{p.name} ({p.unit})</Label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {chartData && chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Parameter Trends</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} />
                <YAxis />
                <Tooltip />
                <Legend />
                {selectedParams.map((paramId, i) => {
                  const paramDef = paramDefs?.find((p) => p._id === paramId)
                  return (
                    <Line
                      key={paramId}
                      type="monotone"
                      dataKey={`values.${paramId}`}
                      name={paramDef?.name || paramId}
                      stroke={COLORS[i % COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
