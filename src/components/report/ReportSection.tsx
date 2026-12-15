import { CircularProgress } from "@mui/material"
import { FileDown } from "lucide-react"
import { useState } from "react"
import type { ReportFormat } from "../../services/reports"
import { useReportNavigationWarning } from "../../utils/reportNavigation"
import { useReport } from "./useReport"

type Props = {
  closingId: string
  hasChanges: boolean
  onTrackingChange: (tracking: boolean) => void
}

export function ReportSection({ closingId, hasChanges, onTrackingChange }: Props) {
  const [format, setFormat] = useState<ReportFormat>("pdf")
  const { tracking, canRetry, errorMessage, retrying, requiresNewReport, start, retry } =
    useReport(closingId)
  useReportNavigationWarning(tracking, onTrackingChange)

  return (
    <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
      <div className="flex items-center gap-2 text-sm font-medium text-white/90">
        <FileDown size={16} aria-hidden="true" />
        Relatório
      </div>
      <p className="text-xs leading-relaxed text-white/60">
        O relatório será gerado com os dados salvos no momento do processamento.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="min-w-0">
          <span className="sr-only">Formato do relatório</span>
          <select
            value={format}
            onChange={(event) => setFormat(event.target.value as ReportFormat)}
            disabled={tracking}
            className="h-10 w-full rounded-control border border-white/15 bg-white/10 px-3 text-sm text-white focus:outline-2 focus:outline-offset-2 focus:outline-white/60 disabled:opacity-50"
          >
            <option className="bg-surface text-ink" value="pdf">PDF</option>
            <option className="bg-surface text-ink" value="csv">CSV</option>
          </select>
        </label>
        {canRetry ? (
          <button
            type="button"
            onClick={() => retry(format)}
            disabled={retrying || (requiresNewReport && hasChanges)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-white/20 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            {retrying && <CircularProgress size={16} color="inherit" aria-hidden="true" />}
            Tentar novamente
          </button>
        ) : (
          <button
            type="button"
            onClick={() => start(format)}
            disabled={tracking || hasChanges}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-white/20 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            {tracking && <CircularProgress size={16} color="inherit" aria-hidden="true" />}
            {tracking ? "Gerando relatório..." : "Gerar relatório"}
          </button>
        )}
      </div>
      {hasChanges && (
        <p className="text-xs text-white/70">Salve as alterações antes de gerar o relatório.</p>
      )}
      {canRetry && <p className="text-xs text-rose-300">{errorMessage}</p>}
    </div>
  )
}
