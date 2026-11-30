'use client'

import { useState, useCallback } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Resume } from '@/types'
import { mockParseResume, mockCalculateATS, mockGenerateSuggestions, createMockResumeFromFile } from '@/lib/mock-data'

interface ResumeUploadProps {
  onUpload: (resume: Resume) => void
  existingResume?: Resume | null
}

export function ResumeUpload({ onUpload, existingResume }: ResumeUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFile = useCallback((file: File) => {
    if (!file) return

    // Validate file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|txt)$/i)) {
      setError('Invalid file type. Please upload PDF, DOCX, or TXT files.')
      return
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File too large. Maximum size is 10MB.')
      return
    }

    setError(null)
    setUploading(true)
    setProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 200)

    // Parse file (mock)
    setTimeout(() => {
      clearInterval(interval)
      setProgress(100)

      const newResume = createMockResumeFromFile(file)

      setUploading(false)
      setProgress(0)
      onUpload(newResume)
    }, 2000)
  }, [onUpload])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleRemoveResume = () => {
    onUpload(null as any)
  }

  if (existingResume && !uploading) {
    return (
      <div className="space-y-6">
        {/* Current Resume Card */}
        <Card className="border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <CardTitle className="text-lg">Current Resume</CardTitle>
                <CardDescription>{existingResume.file_name} • v{existingResume.version}</CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleRemoveResume}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">ATS Score</p>
                <p className="text-3xl font-bold text-primary">{existingResume.ats_score?.overall}%</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">File Size</p>
                <p className="text-3xl font-bold">{(existingResume.file_size / 1024).toFixed(1)} KB</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Uploaded</p>
                <p className="text-3xl font-bold">{new Date(existingResume.uploaded_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1">
                <FileText className="w-3 h-3" />
                {existingResume.file_type.toUpperCase()}
              </Badge>
              <Badge variant={existingResume.ats_score && existingResume.ats_score.overall >= 80 ? 'default' : 'secondary'} className="gap-1">
                <CheckCircle className="w-3 h-3" />
                ATS Optimized
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Upload New Version */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload New Version
            </CardTitle>
            <CardDescription>Replace your current resume with an updated version</CardDescription>
          </CardHeader>
          <CardContent>
            <UploadZone
              onFileSelect={handleFileSelect}
              onDrag={handleDrag}
              onDrop={handleDrop}
              dragActive={dragActive}
              uploading={uploading}
              progress={progress}
              error={error}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-2xl">Upload Your Resume</CardTitle>
        <CardDescription>
          Start your job search journey by uploading your resume. We'll analyze it for ATS compatibility
          and provide AI-powered optimization suggestions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <UploadZone
          onFileSelect={handleFileSelect}
          onDrag={handleDrag}
          onDrop={handleDrop}
          dragActive={dragActive}
          uploading={uploading}
          progress={progress}
          error={error}
        />

        {/* Supported formats */}
        <div className="mt-6 pt-6 border-t">
          <p className="text-sm text-muted-foreground mb-3">Supported formats</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge variant="outline" className="gap-1">
              <FileText className="w-3 h-3" />
              PDF
            </Badge>
            <Badge variant="outline" className="gap-1">
              <FileText className="w-3 h-3" />
              DOCX
            </Badge>
            <Badge variant="outline" className="gap-1">
              <FileText className="w-3 h-3" />
              TXT
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Maximum file size: 10MB • Your data is processed locally and never stored externally
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function UploadZone({
  onFileSelect,
  onDrag,
  onDrop,
  dragActive,
  uploading,
  progress,
  error,
}: {
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void
  onDrag: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent) => void
  dragActive: boolean
  uploading: boolean
  progress: number
  error: string | null
}) {
  return (
    <div
      className={cn(
        'relative border-2 border-dashed rounded-xl p-8 text-center transition-all',
        dragActive
          ? 'border-primary bg-primary/5'
          : uploading
          ? 'border-primary/50'
          : 'border-muted hover:border-primary/50',
        error && 'border-destructive bg-destructive/5'
      )}
      onDragEnter={onDrag}
      onDragLeave={onDrag}
      onDragOver={onDrag}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={onFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={uploading}
        id="resume-upload"
      />

      {uploading ? (
        <div className="space-y-4">
          <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
          <div className="space-y-2">
            <p className="text-lg font-medium">Processing your resume...</p>
            <p className="text-sm text-muted-foreground">Extracting text, analyzing structure, calculating ATS score</p>
          </div>
          <Progress value={progress} className="h-3" />
          <p className="text-sm text-muted-foreground">{Math.round(progress)}% complete</p>
        </div>
      ) : error ? (
        <div className="space-y-4 text-destructive">
          <AlertCircle className="w-12 h-12 mx-auto" />
          <p className="text-lg font-medium">Upload Failed</p>
          <p className="text-sm">{error}</p>
          <Button variant="outline" onClick={() => {}} className="w-fit mx-auto">
            Try Again
          </Button>
        </div>
      ) : (
        <>
          <label htmlFor="resume-upload" className="cursor-pointer">
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Upload className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-medium">Drag & drop your resume here</p>
              <p className="text-sm text-muted-foreground">or click to browse files</p>
            </div>
          </label>
        </>
      )}
    </div>
  )
}