import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useCreateThesis } from '@/hooks/use-thesis'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

const thesisSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  objectives: z.string().optional(),
  hypothesis: z.string().optional(),
  studyType: z.string().min(1, 'Study type is required'),
  sampleSizeTarget: z.number().min(1, 'Sample size must be at least 1'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  department: z.string().optional(),
  guideName: z.string().optional(),
  ethicsApprovalNo: z.string().optional(),
})

type ThesisForm = z.infer<typeof thesisSchema>

export default function CreateThesisPage() {
  const navigate = useNavigate()
  const createThesis = useCreateThesis()
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ThesisForm>({
    resolver: zodResolver(thesisSchema),
  })

  const onSubmit = async (data: ThesisForm) => {
    try {
      const thesis = await createThesis.mutateAsync(data)
      toast.success('Thesis created successfully')
      navigate(`/theses/${thesis._id}`)
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || 'Failed to create thesis')
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Create New Thesis</h1>
      <Card>
        <CardHeader><CardTitle>Thesis Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" {...register('title')} placeholder="Effect of Drug X on HbA1c" />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="objectives">Objectives</Label>
              <Textarea id="objectives" {...register('objectives')} placeholder="To evaluate..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hypothesis">Hypothesis</Label>
              <Textarea id="hypothesis" {...register('hypothesis')} placeholder="Drug X reduces..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Study Type *</Label>
                <Select onValueChange={(v) => setValue('studyType', v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rct">Randomized Controlled Trial</SelectItem>
                    <SelectItem value="cohort">Cohort Study</SelectItem>
                    <SelectItem value="case_control">Case-Control</SelectItem>
                    <SelectItem value="cross_sectional">Cross-Sectional</SelectItem>
                    <SelectItem value="observational">Observational</SelectItem>
                  </SelectContent>
                </Select>
                {errors.studyType && <p className="text-xs text-destructive">{errors.studyType.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sampleSizeTarget">Sample Size Target *</Label>
                <Input id="sampleSizeTarget" type="number" {...register('sampleSizeTarget')} />
                {errors.sampleSizeTarget && <p className="text-xs text-destructive">{errors.sampleSizeTarget.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" {...register('startDate')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" {...register('endDate')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" {...register('department')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guideName">Guide Name</Label>
                <Input id="guideName" {...register('guideName')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ethicsApprovalNo">Ethics Approval Number</Label>
              <Input id="ethicsApprovalNo" {...register('ethicsApprovalNo')} />
            </div>
            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={createThesis.isPending}>
                {createThesis.isPending ? 'Creating...' : 'Create Thesis'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/theses')}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
