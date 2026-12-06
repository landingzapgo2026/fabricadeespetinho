import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  phone: z.string().min(10, 'WhatsApp inválido'),
  address: z.string().min(5, 'Endereço é obrigatório'),
  neighborhoodId: z.number(),
  deliveryType: z.enum(['RETIRADA', 'DELIVERY']),
  paymentMethod: z.enum(['PIX', 'CARTAO', 'DINHEIRO']),
  changeFor: z.string().optional(),
  notes: z.string().optional(),
})

export type CustomerFormData = z.infer<typeof customerSchema>

export const productSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  description: z.string().optional(),
  code: z.string().min(1, 'Código é obrigatório'),
  type: z.enum(['ACOGUE', 'ESPETO']),
  categoryId: z.number(),
  unit: z.enum(['KG', 'UN', 'PCT']),
  price: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: 'Preço inválido',
  }),
  stock: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: 'Estoque inválido',
  }),
  minStock: z.string().optional(),
  active: z.boolean().default(true),
  image: z.string().optional(),
})

export type ProductFormData = z.infer<typeof productSchema>

export const stockMovementSchema = z.object({
  productId: z.number(),
  type: z.enum(['ENTRADA', 'SAIDA', 'AJUSTE']),
  quantity: z.string().refine((val) => !isNaN(parseFloat(val)), {
    message: 'Quantidade inválida',
  }),
  reason: z.string().optional(),
  reference: z.string().optional(),
})

export type StockMovementFormData = z.infer<typeof stockMovementSchema>