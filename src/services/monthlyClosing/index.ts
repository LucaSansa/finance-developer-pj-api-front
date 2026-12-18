import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from ".."
import type {
  CreateMonthlyClosing,
  InvoiceCompany,
  MonthlyClosing,
  MonthlyClosingFilters,
  MonthlyClosingResponse,
  UpdateMonthlyClosing,
} from "./types"

export const monthlyClosingService = {
  getMonthlyClosings: async (filters?: MonthlyClosingFilters): Promise<MonthlyClosingResponse> => {
    const response = await api.get<MonthlyClosingResponse>("/monthly-closing/find-all", {
      params: {
        page: filters?.page,
        limit: filters?.limit,
        startDate: filters?.startDate,
        endDate: filters?.endDate,
      },
    })
    return response.data
  },
  getOneMonthlyClosing: async (id: string): Promise<MonthlyClosing> => {
    const response = await api.get<MonthlyClosing>(`/monthly-closing/find-one`, {
      params: {
        id,
      },
    })
    return response.data
  },
  searchInvoiceCompanies: async (query: string): Promise<InvoiceCompany[]> => {
    const response = await api.get<InvoiceCompany[]>("/monthly-closing/invoice-companies", {
      params: { q: query },
    })
    return response.data
  },
  createMonthlyClosing: async (data: CreateMonthlyClosing): Promise<MonthlyClosing> => {
    const response = await api.post<MonthlyClosing>("/monthly-closing", data)
    return response.data
  },
  updateMonthlyClosing: async (id: string, data: UpdateMonthlyClosing): Promise<MonthlyClosing> => {
    const response = await api.patch<MonthlyClosing>(`/monthly-closing/${id}`, data)
    return response.data
  },
  deleteMonthlyClosing: async (id: string): Promise<void> => {
    await api.delete(`/monthly-closing/${id}`)
  },
}

export const useGetMonthlyClosings = (filters?: MonthlyClosingFilters) => {
  return useQuery({
    queryKey: ["monthlyClosings", filters],
    queryFn: () => monthlyClosingService.getMonthlyClosings(filters),
    enabled: true,
  })
}

export const useCreateMonthlyClosing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMonthlyClosing) => monthlyClosingService.createMonthlyClosing(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthlyClosings"] })
      queryClient.invalidateQueries({ queryKey: ["invoiceCompanies"] })
    },
  })
}

export const useUpdateMonthlyClosing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMonthlyClosing }) =>
      monthlyClosingService.updateMonthlyClosing(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["monthlyClosings"] })
      queryClient.invalidateQueries({ queryKey: ["monthlyClosing", id] })
      queryClient.invalidateQueries({ queryKey: ["invoiceCompanies"] })
    },
  })
}

export const useDeleteMonthlyClosing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => monthlyClosingService.deleteMonthlyClosing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthlyClosings"] })
      queryClient.invalidateQueries({ queryKey: ["invoiceCompanies"] })
    },
  })
}

export const useGetOneMonthlyClosing = (id: string) => {
  return useQuery({
    queryKey: ["monthlyClosing", id],
    queryFn: () => monthlyClosingService.getOneMonthlyClosing(id),
    enabled: !!id,
  })
}

export const useSearchInvoiceCompanies = (query: string) => {
  return useQuery({
    queryKey: ["invoiceCompanies", query],
    queryFn: () => monthlyClosingService.searchInvoiceCompanies(query),
    enabled: query.length >= 3,
  })
}
