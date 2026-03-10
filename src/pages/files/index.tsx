import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTheses } from '@/hooks/use-thesis'
import { usePatients } from '@/hooks/use-patients'
import { usePatientFiles, useUploadFile, useDeleteFile } from '@/hooks/use-files'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Upload, Trash2, FileText, Image } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'

export default function FilesPage() {
  const [searchParams] = useSearchParams()
  const [selectedThesis, setSelectedThesis] = useState(searchParams.get('thesis') || '')
  const [selectedPatient, setSelectedPatient] = useState('')
  const [category, setCategory] = useState<string>('')

  const { data: theses } = useTheses({ limit: 100 })
  const { data: patients } = usePatients(selectedThesis)
  const { data: files, isLoading } = usePatientFiles(selectedPatient, category || undefined)
  const uploadFile = useUploadFile()
  const deleteFile = useDeleteFile()

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !selectedPatient) return
    try {
      await uploadFile.mutateAsync({ patientId: selectedPatient, file, category: category || 'other' })
      toast.success('File uploaded')
    } catch { toast.error('Upload failed') }
    e.target.value = ''
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this file?')) return
    try { await deleteFile.mutateAsync(id); toast.success('File deleted') }
    catch { toast.error('Delete failed') }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Files</h1>

      <div className="flex gap-4 flex-wrap">
        <Select value={selectedThesis} onValueChange={(v) => { setSelectedThesis(v); setSelectedPatient('') }}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Select thesis" /></SelectTrigger>
          <SelectContent>{theses?.data?.map((t) => <SelectItem key={t._id} value={t._id}>{t.title}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedPatient} onValueChange={setSelectedPatient}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Select patient" /></SelectTrigger>
          <SelectContent>{patients?.data?.map((p) => <SelectItem key={p._id} value={p._id}>{p.studyCode}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={category} onValueChange={(v) => setCategory(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="lab_report">Lab Report</SelectItem>
            <SelectItem value="scan">Scan</SelectItem>
            <SelectItem value="consent">Consent</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectedPatient && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Upload File</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Label htmlFor="file-upload" className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-4 py-8 w-full justify-center hover:bg-muted">
                <Upload className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Click to upload (PDF, PNG, JPG)</span>
              </Label>
              <Input id="file-upload" type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={handleUpload} />
            </div>
          </CardContent>
        </Card>
      )}

      {selectedPatient && (isLoading ? <Skeleton className="h-48" /> : files && files.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((f) => (
            <Card key={f._id}>
              <CardContent className="flex items-start gap-3 pt-4">
                {f.mimeType.includes('pdf') ? <FileText className="h-8 w-8 text-red-500" /> : <Image className="h-8 w-8 text-blue-500" />}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{f.name}</p>
                  <Badge variant="outline" className="text-xs capitalize mt-1">{f.category.replace('_', ' ')}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(f.uploadedAt)}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(f._id)}><Trash2 className="h-4 w-4" /></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center"><p className="text-muted-foreground">No files uploaded yet</p></Card>
      ))}
    </div>
  )
}
