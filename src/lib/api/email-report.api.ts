import { config } from '@/config/environment'
import { AxiosError } from 'axios'
import { api } from './api'
import { getDummyRecipientsPage, USE_DUMMY_RECIPIENTS_REPORT } from './email-report-recipients-dummy'
import type {
  CampaignReport,
  LinkStat,
  RecipientLinkStat,
  RecipientsPage,
  ReportQueryParams,
  RunReport,
} from './email-report-types'

export function getReportApiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data
    if (data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string') {
      return (data as { error: string }).error
    }
  }
  return fallback
}

function buildReportQuery(params?: ReportQueryParams): string {
  if (!params) return ''
  const q = new URLSearchParams()
  if (params.from) q.set('from', params.from)
  if (params.to) q.set('to', params.to)
  if (params.runId) q.set('runId', params.runId)
  if (params.page) q.set('page', String(params.page))
  if (params.filter) q.set('filter', params.filter)
  if (params.search) q.set('search', params.search)
  const s = q.toString()
  return s ? `?${s}` : ''
}

export const EmailReportAPI = {
  summary: async (emailId: string, params?: ReportQueryParams): Promise<CampaignReport> => {
    try {
      const qs = buildReportQuery(params)
      return await api.get<CampaignReport>(`/emails/${emailId}/report${qs}`)
    } catch (error) {
      console.error('Error fetching campaign report:', error)
      throw error
    }
  },

  runs: async (emailId: string, params?: ReportQueryParams): Promise<RunReport[]> => {
    try {
      const qs = buildReportQuery(params)
      const data = await api.get<RunReport[]>(`/emails/${emailId}/report/runs${qs}`)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error fetching run reports:', error)
      throw error
    }
  },

  recipients: async (emailId: string, params?: ReportQueryParams): Promise<RecipientsPage> => {
    if (USE_DUMMY_RECIPIENTS_REPORT) {
      await new Promise((r) => setTimeout(r, 400))
      return getDummyRecipientsPage(params)
    }

    try {
      const qs = buildReportQuery(params)
      const data = await api.get<RecipientsPage>(`/emails/${emailId}/report/recipients${qs}`)
      return {
        items: Array.isArray(data?.items) ? data.items : [],
        total: data?.total ?? 0,
        page: data?.page ?? params?.page ?? 1,
        pageSize: data?.pageSize ?? 100,
      }
    } catch (error) {
      console.error('Error fetching recipient stats:', error)
      throw error
    }
  },

  links: async (emailId: string, params?: ReportQueryParams): Promise<LinkStat[]> => {
    try {
      const qs = buildReportQuery(params)
      const data = await api.get<LinkStat[]>(`/emails/${emailId}/report/links${qs}`)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error fetching link stats:', error)
      throw error
    }
  },

  recipientLinks: async (emailId: string, sendId: number): Promise<RecipientLinkStat[]> => {
    try {
      const data = await api.get<RecipientLinkStat[]>(`/emails/${emailId}/report/recipients/${sendId}/links`)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error fetching recipient link stats:', error)
      throw error
    }
  },

  downloadCsv: async (emailId: string, params?: ReportQueryParams): Promise<void> => {
    try {
      const qs = buildReportQuery(params)
      const res = await fetch(`${config.api.url}/emails/${emailId}/report.csv${qs}`, { credentials: 'include' })
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Download failed' }))
        throw new Error(body.error || 'Download failed')
      }
      const blob = await res.blob()
      const disposition = res.headers.get('Content-Disposition') ?? ''
      const match = disposition.match(/filename="([^"]+)"/)
      const filename = match?.[1] ?? `email-report-${emailId}.csv`
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading CSV:', error)
      throw error
    }
  },
}
