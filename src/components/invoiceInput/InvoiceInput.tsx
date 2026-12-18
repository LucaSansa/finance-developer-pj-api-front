import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { useEffect, useState } from "react"
import type * as yup from "yup"
import { currencyMask } from "../../utils/masks"
import { maskCnpj } from "../../utils/maskCnpj"
import { invoiceSchema } from "../../utils/schemas/invoiceSchema"
import { Input } from "../input/Input"
import { useSearchInvoiceCompanies } from "../../services/monthlyClosing"
import type { InvoiceCompany } from "../../services/monthlyClosing/types"
import type { InvoiceItem } from "../monthlyClosingModal/types"

type InvoiceInputProps = {
  addInvoice: (data: InvoiceItem) => void
}

type FormData = yup.InferType<typeof invoiceSchema>

export function InvoiceInput({ addInvoice }: InvoiceInputProps) {
  const {
    handleSubmit,
    control,
    register,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(invoiceSchema),
    defaultValues: { value: "", companyName: "", cnpj: "" },
  })

  const [search, setSearch] = useState<{ field: "companyName" | "cnpj"; query: string } | null>(null)
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const query = search?.query.trim() ?? ""
  const { data: companies, isFetching, isError } = useSearchInvoiceCompanies(
    query === debouncedQuery ? query : "",
  )

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(timeout)
  }, [query])

  const companyNameField = register("companyName")
  const cnpjField = register("cnpj")

  const selectCompany = (company: InvoiceCompany) => {
    if (company.companyName) {
      setValue("companyName", company.companyName, { shouldDirty: true, shouldValidate: true })
    }
    if (company.cnpj) {
      setValue("cnpj", maskCnpj(company.cnpj), { shouldDirty: true, shouldValidate: true })
    }
    setSearch(null)
  }

  const suggestions = search && query.length >= 3 &&
    (query !== debouncedQuery || isFetching || isError || !!companies?.length) && (
    <div className="absolute top-full left-0 z-20 mt-1 w-full rounded-control border border-line-soft bg-surface shadow-panel">
      {query !== debouncedQuery || isFetching ? (
        <p className="px-3 py-2 text-sm text-ink-faint">Buscando empresas...</p>
      ) : isError ? (
        <p className="px-3 py-2 text-sm text-expense">Não foi possível buscar empresas.</p>
      ) : companies?.length ? (
        <ul className="max-h-52 overflow-auto py-1">
          {companies.map((company, index) => (
            <li key={`${company.companyName}-${company.cnpj}-${index}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectCompany(company)}
                className="flex w-full flex-col gap-0.5 px-3 py-2 text-left text-sm text-ink hover:bg-brand-soft focus:bg-brand-soft"
              >
                {company.companyName && <span>{company.companyName}</span>}
                {company.cnpj && <span>{maskCnpj(company.cnpj)}</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )

  const onSubmit = (data: FormData) => {
    addInvoice({
      value: data.value,
      ...(data.companyName.trim() ? { companyName: data.companyName.trim() } : {}),
      ...(data.cnpj ? { cnpj: data.cnpj } : {}),
    })
    reset()
  }

  return (
    <div className="border border-line-soft rounded-card p-4 bg-surface-inset/40">
      <p className="text-xs font-medium text-ink-faint uppercase tracking-wide mb-3">
        Nova nota fiscal
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="invoice-value" className="text-xs font-medium text-ink-soft">
            Valor da nota
          </label>
          <Controller
            name="value"
            control={control}
            render={({ field, fieldState }) => (
              <Input
                {...field}
                id="invoice-value"
                inputMode="numeric"
                placeholder="R$ 0,00"
                onChange={(e) => field.onChange(currencyMask(e.target.value))}
                error={fieldState.error?.message}
                className="h-10"
              />
            )}
          />
        </div>
        <div
          className="relative flex flex-col gap-1.5"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setSearch(null)
          }}
        >
          <label htmlFor="invoice-company-name" className="text-xs font-medium text-ink-soft">
            Nome da empresa (opcional)
          </label>
          <Input
            id="invoice-company-name"
            placeholder="Nome da empresa"
            autoComplete="off"
            maxLength={100}
            {...companyNameField}
            onFocus={(e) => setSearch({ field: "companyName", query: e.target.value })}
            onChange={(e) => {
              companyNameField.onChange(e)
              setSearch({ field: "companyName", query: e.target.value })
            }}
            className="h-10"
          />
          {search?.field === "companyName" && suggestions}
        </div>
        <div
          className="relative flex flex-col gap-1.5"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setSearch(null)
          }}
        >
          <label htmlFor="invoice-cnpj" className="text-xs font-medium text-ink-soft">
            CNPJ (opcional)
          </label>
          <Input
            id="invoice-cnpj"
            inputMode="numeric"
            maxLength={18}
            placeholder="00.000.000/0000-00"
            autoComplete="off"
            {...cnpjField}
            onFocus={(e) =>
              setSearch({ field: "cnpj", query: e.target.value.replace(/\D/g, "") })
            }
            onChange={(e) => {
              e.target.value = maskCnpj(e.target.value)
              cnpjField.onChange(e)
              setSearch({ field: "cnpj", query: e.target.value.replace(/\D/g, "") })
            }}
            error={errors.cnpj?.message}
            className="h-10"
          />
          {search?.field === "cnpj" && suggestions}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit(onSubmit)}
        className="mt-4 w-full sm:w-auto px-5 py-2.5 rounded-control bg-ink text-white text-sm font-medium hover:bg-ink-soft transition-colors cursor-pointer"
      >
        + Adicionar nota
      </button>
    </div>
  )
}
