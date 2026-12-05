import { Link } from "react-router-dom"
import { Layout } from "../../components/layout/Layout"
import { useSession } from "../../stores/session"

export function NotFound() {
  const { session } = useSession()

  return (
    <Layout showHeader={Boolean(session?.access_token)}>
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="w-full max-w-xl rounded-card border border-line-soft bg-surface px-6 py-12 text-center shadow-card sm:px-12">
          {!session?.access_token && (
            <div className="mb-8 flex items-center justify-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-brand text-sm font-bold text-white">
                FP
              </div>
              <span className="text-base font-semibold text-ink">Finance PJ</span>
            </div>
          )}
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-xl font-bold text-brand">
            404
          </div>
          <h1 className="mb-3 text-2xl font-semibold tracking-tight text-ink">
            A página não existe
          </h1>
          <p className="mx-auto mb-8 max-w-sm text-sm text-ink-faint">
            Não existe uma página neste endereço.
          </p>
          <Link
            to="/"
            className="inline-flex h-10 items-center justify-center rounded-control bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-strong"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </Layout>
  )
}
