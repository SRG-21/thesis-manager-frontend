import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useTheses } from '@/hooks/use-thesis'
import { usePatients, useCreatePatient } from '@/hooks/use-patients'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Plus, Search } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

export default function PatientListPage() {
  const [searchParams] = useSearchParams()
  const thesisId = searchParams.get('thesis') || ''
  const [search, setSearch] = useState('')
  const [enrollOpen, setEnrollOpen] = useState(false)
  const [enrollData, setEnrollData] = useState<Record<string, any>>({})

  const { data: theses } = useTheses({ limit: 100 })
  const [selectedThesis, setSelectedThesis] = useState(thesisId)
  const { data, isLoading } = usePatients(selectedThesis, { search: search || undefined })
  const createPatient = useCreatePatient()

  const handleEnroll = async () => {
    try {
      await createPatient.mutateAsync({
        thesisId: selectedThesis,
        data: {
          demographics: enrollData.demographics || {},
          inclusionCriteria: enrollData.inclusionCriteria || {},
          enrollmentDate: enrollData.enrollmentDate || new Date().toISOString().split('T')[0],
        },
      })
      toast.success('Patient enrolled')
      setEnrollOpen(false)
      setEnrollData({})
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || 'Failed to enroll patient')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Patients</h1>
        {selectedThesis && (
          <Dialog open={enrollOpen} onOpenChange={setEnrollOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Enroll Patient</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Enroll New Patient</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Enrollment Date</Label>
                  <Input type="date" value={enrollData.enrollmentDate || ''} onChange={(e) => setEnrollData({ ...enrollData, enrollmentDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input type="number" onChange={(e) => setEnrollData({ ...enrollData, demographics: { ...enrollData.demographics, Age: +e.target.value } })} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select onValueChange={(v) => setEnrollData({ ...enrollData, demographics: { ...enrollData.demographics, Gender: v } })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleEnroll} disabled={createPatient.isPending}>{createPatient.isPending ? 'Enrolling...' : 'Enroll'}</Button>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex gap-4">
        <Select value={selectedThesis} onValueChange={setSelectedThesis}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Select a thesis" /></SelectTrigger>
          <SelectContent>
            {theses?.data?.map((t) => <SelectItem key={t._id} value={t._id}>{t.title}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by study code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      {!selectedThesis ? (
        <Card className="p-12 text-center"><p className="text-muted-foreground">Select a thesis to view patients</p></Card>
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : data?.data && data.data.length > 0 ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Study Code</TableHead>
                <TableHead>Demographics</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Enrolled</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((patient) => (
                <TableRow key={patient._id}>
                  <TableCell><Link to={`/patients/${patient._id}`} className="font-medium text-primary hover:underline">{patient.studyCode}</Link></TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {Object.entries(patient.demographics || {}).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(', ')}
                  </TableCell>
                  <TableCell><Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className="capitalize">{patient.status}</Badge></TableCell>
                  <TableCell>{formatDate(patient.enrollmentDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card className="p-12 text-center"><p className="text-muted-foreground">No patients enrolled yet</p></Card>
      )}
    </div>
  )
}
