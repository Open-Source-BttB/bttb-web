'use client'

import { YoutubeAPI, type UploadCsvResponse } from '@/lib/api/youtube.api'
import { Card, Spinner } from '@/ui'
import { Button, Field, Heading, Input, Label, Text } from '@/ui-kit'
import { CheckCircleIcon, DocumentArrowUpIcon, ExclamationCircleIcon } from '@heroicons/react/16/solid'
import { useCallback, useState } from 'react'

export default function YoutubeContentPage() {
  const [file, setFile] = useState<File | null>(null)
  const [maxEmbeddingJobs, setMaxEmbeddingJobs] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [response, setResponse] = useState<UploadCsvResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.csv')) {
        setError('Please select a CSV file')
        setFile(null)
        return
      }
      setFile(selectedFile)
      setError(null)
      setResponse(null)
    }
  }, [])

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()

      if (!file) {
        setError('Please select a file')
        return
      }

      setIsUploading(true)
      setError(null)
      setResponse(null)

      try {
        let maxJobs: number | undefined = undefined
        if (maxEmbeddingJobs.trim()) {
          const parsed = parseInt(maxEmbeddingJobs, 10)
          if (isNaN(parsed) || parsed <= 0) {
            setError('Max embedding jobs must be a positive number')
            setIsUploading(false)
            return
          }
          maxJobs = parsed
        }

        const result = await YoutubeAPI.uploadCsv(file, maxJobs)
        setResponse(result)
        setFile(null)
        setMaxEmbeddingJobs('')
        // Reset file input
        const fileInput = document.getElementById('csv-file-input') as HTMLInputElement
        if (fileInput) {
          fileInput.value = ''
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to upload CSV file')
      } finally {
        setIsUploading(false)
      }
    },
    [file, maxEmbeddingJobs]
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <Heading level={1} className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
          YouTube Content Upload
        </Heading>
        <Text className="text-slate-500 dark:text-slate-400">
          Upload a CSV file to process YouTube content and create embedding jobs.
        </Text>
      </div>

      <Card className="border-gray-200 bg-slate-50 p-8 shadow-lg dark:border-slate-700 dark:bg-slate-800">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="csv-file-input"
              className="mb-2 block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              CSV File
            </label>
            <div className="flex items-center gap-4">
              <input
                id="csv-file-input"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={isUploading}
                className="block w-full text-sm text-slate-900 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white file:hover:bg-indigo-700 dark:bg-slate-700 dark:text-slate-100 dark:file:bg-indigo-500 dark:file:hover:bg-indigo-400"
              />
            </div>
            {file && (
              <Text className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </Text>
            )}
          </div>

          <div>
            <Field>
              <Label
                htmlFor="max-embedding-jobs"
                className="mb-2 block text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                Max Embedding Jobs (Optional)
              </Label>
              <Input
                id="max-embedding-jobs"
                type="number"
                min="1"
                value={maxEmbeddingJobs}
                onChange={(e) => setMaxEmbeddingJobs(e.target.value)}
                disabled={isUploading}
                placeholder="Leave empty for no limit"
              />
            </Field>

            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Maximum number of embedding jobs to create. Leave empty for no limit.
            </Text>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-700 dark:bg-red-900/20 dark:text-red-100">
              <ExclamationCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <Text className="text-sm">{error}</Text>
            </div>
          )}

          {response && (
            <div className="space-y-4 rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-700 dark:bg-green-900/20">
              <div className="flex items-start gap-3">
                <CheckCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600 dark:text-green-400" />
                <div className="flex-1">
                  <Text className="mb-2 font-semibold text-green-900 dark:text-green-100">{response.message}</Text>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-md bg-white/50 p-3 dark:bg-slate-800/50">
                      <Text className="text-xs text-green-700 dark:text-green-300">Rows Processed</Text>
                      <Text className="text-lg font-bold text-green-900 dark:text-green-100">
                        {response.rows_processed.toLocaleString()}
                      </Text>
                    </div>
                    <div className="rounded-md bg-white/50 p-3 dark:bg-slate-800/50">
                      <Text className="text-xs text-green-700 dark:text-green-300">Rows Inserted</Text>
                      <Text className="text-lg font-bold text-green-900 dark:text-green-100">
                        {response.rows_inserted.toLocaleString()}
                      </Text>
                    </div>
                    <div className="rounded-md bg-white/50 p-3 dark:bg-slate-800/50">
                      <Text className="text-xs text-green-700 dark:text-green-300">Embedding Jobs Added</Text>
                      <Text className="text-lg font-bold text-green-900 dark:text-green-100">
                        {response.embedding_jobs_added.toLocaleString()}
                      </Text>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!file || isUploading}
              className="min-w-[140px] bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {isUploading ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Uploading...
                </>
              ) : (
                <>
                  <DocumentArrowUpIcon className="mr-2 h-4 w-4" />
                  Upload CSV
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
