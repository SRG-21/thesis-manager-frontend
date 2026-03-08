import { useParams } from 'react-router-dom'
import { usePatient, usePatientTimeline } from '@/hooks/use-patients'
import { usePatientParameters } from '@/hooks/use-parameters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: patient, isLoading } = usePatient(id!)
  const { data: paramData } = usePatientParameters(id!)
  const { data: timeline } = usePatientTimeline(id!)

  if (isLoading) return <Skeleton className="h-96" />
  if (!patient) return <p>Patient not found</p>

  const getValueColor = (value: number, min: number, max: number) => {
    if (value >= min && value <= max) return 'text-green-600 bg-green-50'
    if (value < min * 0.8 || value > max * 1.2) return 'text-red-600 bg-red-50'
    return 'text-yellow-600 bg-yellow-50'
  }

  const getTrendIcon = (trend: string | null) => {
    if (trend === 'up') return '↑'
    if (trend === 'down') return '↓'
    return '→'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{patient.studyCode}</h1>
          <p className="text-muted-foreground">Enrolled {formatDate(patient.enrollmentDate)}</p>
        </div>
        <Badge className="capitalize">{patient.status}</Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-base">Demographics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {Object.entries(patient.demographics || {}).map(([key, val]) => (
              <div key={key} className="flex justify-between"><span className="text-muted-foreground">{key}</span><span>{String(val)}</span></div>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-base">Comparative Data</CardTitle></CardHeader>
          <CardContent>
            {paramData ? (
              <div className="overflow-x-auto">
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
                        <TableCell className="font-medium">{p.name} ({p.unit})</TableCell>
                        {paramData.dates.map((d) => {
                          const entry = paramData.entries[p.id]?.[d]
                          return (
                            <TableCell key={d}>
                              {entry ? (
                                <span className={cn('rounded px-2 py-0.5 text-sm', getValueColor(entry.value, p.normalMin, p.normalMax))}>
                                  {entry.value} {getTrendIcon(entry.trend)}
                                </span>
                              ) : '—'}
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : <p className="text-muted-foreground">No data recorded yet</p>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
        <CardContent>
          {timeline && timeline.length > 0 ? (
            <div className="space-y-3">
              {timeline.map((event, i) => (
                <div key={i} className="flex items-center gap-4 rounded border p-3">
                  <Badge variant="outline" className="capitalize">{event.type.replace('_', ' ')}</Badge>
                  <span className="text-sm">{formatDate(event.date)}</span>
                  <span className="text-sm text-muted-foreground">{JSON.stringify(event.data).slice(0, 60)}...</span>
                </div>
              ))}
            </div>
          ) : <p className="text-muted-foreground">No timeline events</p>}
        </CardContent>
      </Card>
    </div>
  )
}
