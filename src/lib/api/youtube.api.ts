import { api } from './api'

export interface UploadCsvResponse {
  embedding_jobs_added: number
  message: string
  rows_inserted: number
  rows_processed: number
}

export const YoutubeAPI = {
  /**
   * Upload CSV file for YouTube content processing
   * @param file - The CSV file to upload
   * @param maxEmbeddingJobs - Optional maximum number of embedding jobs to create
   * @returns Response with processing results
   */
  uploadCsv: async (file: File, maxEmbeddingJobs?: number): Promise<UploadCsvResponse> => {
    try {
      const formData = new FormData()
      formData.append('csv', file)

      if (maxEmbeddingJobs !== undefined && maxEmbeddingJobs > 0) {
        formData.append('max_embedding_jobs', maxEmbeddingJobs.toString())
      }

      // Don't set Content-Type header - browser will set it with proper boundary
      const response = await api.post<UploadCsvResponse>('/youtube/content/upload-csv', formData)

      return response
    } catch (error) {
      console.error('Error uploading CSV:', error)
      throw error
    }
  },

  /**
   * Get relevant videos from YouTube
   * @param payload - The payload containing the query
   * @returns The relevant videos
   */
  getRelevantVideos: async (payload: {
    query: string
  }): Promise<{
    query: string
    results: any[]
    count: number
  }> => {
    try {
      const response = await api.post<{ query: string; results: any[]; count: number }>(
        '/youtube/content/search',
        payload
      )
      console.log('responseresponse toolCalltoolCall', response)
      return response
    } catch (error) {
      console.error('Error getting relevant videos:', error)
      throw error
    }
  },
}
