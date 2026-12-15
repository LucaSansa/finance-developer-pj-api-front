import { useMutation, useQuery } from "@tanstack/react-query"
import { CanceledError } from "axios"
import { api } from ".."

export type ReportFormat = "pdf" | "csv"
export type ReportStatus = "queued" | "processing" | "completed" | "failed" | "expired"
export type ReportJobRef = { id: string; format: ReportFormat }

export interface ReportJob {
  id: string
  format: ReportFormat
  status: ReportStatus
  dataReadAt: string | null
  expiresAt: string | null
  downloadUrl: string | null
  message: string | null
}

export const reportService = {
  async create(closingId: string, format: ReportFormat, signal: AbortSignal) {
    const response = await api.post<Pick<ReportJob, "id" | "format" | "status">>(
      `/monthly-closing/${closingId}/reports`,
      { format },
      { signal },
    )
    return response.data
  },

  async status(id: string, signal: AbortSignal) {
    const response = await api.get<ReportJob>(`/reports/${id}`, { signal })
    return response.data
  },

  async download(id: string, signal: AbortSignal) {
    const response = await api.get<Blob>(`/reports/${id}/download`, {
      responseType: "blob",
      signal,
    })
    return response.data
  },
}

export function useCreateReport() {
  return useMutation({
    mutationFn: ({ closingId, format, signal }: {
      closingId: string
      format: ReportFormat
      signal: AbortSignal
    }) => reportService.create(closingId, format, signal),
  })
}

export function useReportStatus(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["report", id],
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID do relatório ausente.")
      return reportService.status(id, signal)
    },
    enabled: !!id && enabled,
    retry: false,
    refetchInterval: (query) => {
      if (query.state.status === "error") return false
      const status = query.state.data?.status
      return status === "queued" || status === "processing" ? 2000 : false
    },
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
  })
}

function saveReportFile(file: Blob, job: ReportJobRef) {
  const url = URL.createObjectURL(file)
  try {
    const link = document.createElement("a")
    link.href = url
    link.download = `relatorio-${job.id}.${job.format}`
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

export function useDownloadReport() {
  return useMutation({
    mutationFn: async ({ job, signal }: { job: ReportJobRef; signal: AbortSignal }) => {
      const file = await reportService.download(job.id, signal)
      if (signal.aborted) throw new CanceledError("Download cancelado.")
      saveReportFile(file, job)
    },
  })
}
