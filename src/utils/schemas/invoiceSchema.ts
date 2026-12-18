import * as yup from "yup"
import { isValidCnpj } from "../isValidCnpj"

export const invoiceSchema = yup.object({
  value: yup
    .string()
    .required("Informe o valor da nota")
    .test("non-zero", "Informe um valor maior que zero", (value) => value !== "R$ 0,00"),
  companyName: yup.string().default(""),
  cnpj: yup
    .string()
    .default("")
    .test("cnpj-valid", "CNPJ inválido", (value) => !value || isValidCnpj(value)),
})
