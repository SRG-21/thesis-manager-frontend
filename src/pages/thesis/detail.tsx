import { useParams, Link } from 'react-router-dom'
import { useThesis, useUpdateThesis, useAddCollaborator } from '@/hooks/use-thesis'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatDate } from '@/lib/utils'
import { Edit, Users, UserPlus, FileText, BarChart3 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export default function ThesisDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: thesis, isLoading } = useThesis(id!)
  const updateThesis = useUpdateThesis()
  const addCollaborator = useAddCollaborator()
  const [collabEmail, setCollabEmail] = useState('')
  const [collabOpen, setCollabOpen] = useState(false)

  if (isLoading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
  if (!thesis) return <p>Thesis not found</p>

  const handleStatusChange = async (newStatus: string) => {
    if (confirm(`Change status to "${newStatus}"?`)) {
      try {
        await updateThesis.mutateAsync({ id: thesis._id, data: { status: newStatus as any } })
        toast.success('Status updated')
      } catch { toast.error('Failed to update status') }
    }
  }

  const handleAddCollaborator = async () => {
    try {
      await addCollaborator.mutateAsync({ id: thesis._id, email: collabEmail })
      toast.success('Collaborator added')
      setCollabEmail('')
      setCollabOpen(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || 'Failed to add collaborator')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{thesis.title}</h1>
          <p className="text-muted-foreground mt-1">Created {formatDate(thesis.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/theses/${thesis._id}/edit`}><Button variant="outline"><Edit className="mr-2 h-4 w-4" />Edit</Button></Link>
          <Link to={`/theses/${thesis._id}/proforma`}><Button variant="outline"><FileText className="mr-2 h-4 w-4" />Proforma</Button></Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-muted-foreground">Status:</span> <Badge className="ml-2 capitalize">{thesis.status}</Badge></div>
              <div><span className="text-muted-foreground">Study Type:</span> <span className="ml-2 capitalize">{thesis.studyType}</span></div>
              <div><span className="text-muted-foreground">Department:</span> <span className="ml-2">{thesis.department || '—'}</span></div>
              <div><span className="text-muted-foreground">Guide:</span> <span className="ml-2">{thesis.guideName || '—'}</span></div>
              <div><span className="text-muted-foreground">Sample Size:</span> <span className="ml-2">{thesis.sampleSizeTarget}</span></div>
              <div><span className="text-muted-foreground">Ethics No:</span> <span className="ml-2">{thesis.ethicsApprovalNo || '—'}</span></div>
              {thesis.startDate && <div><span className="text-muted-foreground">Start:</span> <span className="ml-2">{formatDate(thesis.startDate)}</span></div>}
              {thesis.endDate && <div><span className="text-muted-foreground">End:</span> <span className="ml-2">{formatDate(thesis.endDate)}</span></div>}
            </div>
            {thesis.objectives && <><Separator /><div><h4 className="font-medium mb-1">Objectives</h4><p className="text-sm text-muted-foreground">{thesis.objectives}</p></div></>}
            {thesis.hypothesis && <><Separator /><div><h4 className="font-medium mb-1">Hypothesis</h4><p className="text-sm text-muted-foreground">{thesis.hypothesis}</p></div></>}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Status Workflow</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {thesis.status === 'draft' && <Button size="sm" onClick={() => handleStatusChange('active')}>Activate Study</Button>}
              {thesis.status === 'active' && <Button size="sm" onClick={() => handleStatusChange('completed')}>Mark Completed</Button>}
              {thesis.status !== 'archived' && <Button size="sm" variant="outline" onClick={() => handleStatusChange('archived')}>Archive</Button>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Collaborators</CardTitle>
              <Dialog open={collabOpen} onOpenChange={setCollabOpen}>
                <DialogTrigger asChild><Button size="icon" variant="ghost"><UserPlus className="h-4 w-4" /></Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add Collaborator</DialogTitle></DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input value={collabEmail} onChange={(e) => setCollabEmail(e.target.value)} placeholder="collaborator@hospital.com" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddCollaborator} disabled={addCollaborator.isPending}>Add</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {thesis.collaborators.length > 0 ? (
                <div className="space-y-2">
                  {thesis.collaborators.map((c) => (
                    <div key={c._id} className="flex items-center gap-2 text-sm">
                      <Users className="h-3 w-3" /><span>{c.name}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No collaborators yet</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Quick Links</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Link to={`/patients?thesis=${thesis._id}`}><Button variant="outline" size="sm" className="w-full justify-start"><Users className="mr-2 h-4 w-4" />Patients</Button></Link>
              <Link to={`/charts?thesis=${thesis._id}`}><Button variant="outline" size="sm" className="w-full justify-start"><BarChart3 className="mr-2 h-4 w-4" />Charts & Stats</Button></Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
