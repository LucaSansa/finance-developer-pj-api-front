export const reportLeaveMessage =
  "O acompanhamento do relatório será perdido. O processamento continuará na API e será necessário gerar um novo relatório ao voltar. Deseja sair?"

export function confirmReportExit(tracking: boolean) {
  return !tracking || window.confirm(reportLeaveMessage)
}

export function useReportNavigationWarning(
  tracking: boolean,
  onTrackingChange: (tracking: boolean) => void,
) {
  const blocker = useBlocker(tracking)

  useEffect(() => {
    onTrackingChange(tracking)
    return () => onTrackingChange(false)
  }, [tracking, onTrackingChange])

  useEffect(() => {
    if (!tracking) return
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", beforeUnload)
    return () => window.removeEventListener("beforeunload", beforeUnload)
  }, [tracking])

  useEffect(() => {
    if (blocker.state !== "blocked") return
    if (confirmReportExit(true)) blocker.proceed()
    else blocker.reset()
  }, [blocker])
}
import { useEffect } from "react"
import { useBlocker } from "react-router-dom"

