import axios from "axios"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import {
  useCreateReport,
  useDownloadReport,
  useReportStatus,
  type ReportFormat,
  type ReportJobRef,
} from "../../services/reports"

export function useReport(closingId: string) {
  const [job, setJob] = useState<ReportJobRef | null>(null)
  const controller = useRef(new AbortController())
  const starting = useRef(false)
  const automaticDownload = useRef<string | null>(null)
  const create = useCreateReport()
  const download = useDownloadReport()
  const expiredDownload = axios.isAxiosError(download.error) && download.error.response?.status === 410
  const statusQuery = useReportStatus(job?.id, !download.isSuccess && !expiredDownload)
  const status = statusQuery.data?.status
  const terminal = expiredDownload || status === "failed" || status === "expired"
  const tracking = create.isPending || (!!job && !download.isSuccess && !terminal)
  const canRetry = create.isError || terminal || (!!job && (statusQuery.isError || download.isError))

  useEffect(() => {
    const current = new AbortController()
    controller.current = current
    return () => current.abort()
  }, [])

  const { mutate: downloadFile, isIdle: downloadIdle } = download
  useEffect(() => {
    if (
      job && statusQuery.isSuccess && status === "completed" &&
      downloadIdle && automaticDownload.current !== job.id
    ) {
      automaticDownload.current = job.id
      downloadFile({ job, signal: controller.current.signal })
    }
  }, [job, status, statusQuery.isSuccess, downloadIdle, downloadFile])

  useEffect(() => {
    if (download.isSuccess) toast.success("Download do relatório iniciado.")
  }, [download.isSuccess])

  useEffect(() => {
    if (status === "failed") {
      toast.error(statusQuery.data?.message || "Não foi possível gerar o relatório.")
    } else if (status === "expired") {
      toast.error("O relatório expirou. Gere um novo relatório.")
    }
  }, [status, statusQuery.data?.message])

  function start(format: ReportFormat) {
    if (starting.current) return
    starting.current = true
    automaticDownload.current = null
    setJob(null)
    download.reset()
    create.mutate(
      { closingId, format, signal: controller.current.signal },
      {
        onSuccess: (created) => setJob({ id: created.id, format: created.format }),
        onSettled: () => { starting.current = false },
      },
    )
  }

  function retry(format: ReportFormat) {
    if (create.isError || terminal) start(format)
    else if (download.isError && job) downloadFile({ job, signal: controller.current.signal })
    else void statusQuery.refetch()
  }

  let errorMessage = ""
  if (create.isError) {
    errorMessage = "Não foi possível confirmar o pedido. Uma nova tentativa pode gerar outro relatório."
  } else if (expiredDownload || status === "expired") {
    errorMessage = "O relatório expirou. Tente gerar um novo relatório."
  } else if (status === "failed") {
    errorMessage = "Não foi possível gerar o relatório. Tente novamente."
  } else if (download.isError) {
    errorMessage = "Não foi possível baixar o relatório."
  } else if (statusQuery.isError) {
    errorMessage = "Não foi possível consultar o relatório."
  }

  return {
    tracking,
    canRetry,
    errorMessage,
    retrying: create.isPending || download.isPending || statusQuery.isFetching,
    requiresNewReport: create.isError || terminal,
    start,
    retry,
  }
}
