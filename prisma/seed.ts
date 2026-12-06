import { PrismaClient, Role, ProductType, UnitType, DeliveryType, PaymentMethod, OrderStatus, OrderSource, MovementType, UnidadeCompra, UnidadeUso, ProductionStatus, DeliveryOption, PaymentStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 1. Usuários por setor
  const users = [
    { name: 'Administrador', email: 'admin@fabricaespetos.com', password: 'admin123', role: Role.ADMIN },
    { name: 'Setor Açougue', email: 'acougue@fabricaespetos.com', password: 'acougue123', role: Role.ACOUGUE },
    { name: 'Setor Produção', email: 'producao@fabricaespetos.com', password: 'producao123', role: Role.PRODUCAO },
    { name: 'Caixa PDV', email: 'caixa@fabricaespetos.com', password: 'caixa123', role: Role.CAIXA },
  ]
  for (const u of users) {
    const senhaHash = await bcrypt.hash(u.password, 10)
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, password: senhaHash, role: u.role },
    })
  }
  console.log(`👤 ${users.length} usuários criados`)

  // 2. Bairros de Pentecoste - CE
  const bairros = [
    { name: 'Centro', deliveryFee: 4.00, estimatedTime: 20 },
    { name: 'Pedreiras', deliveryFee: 5.00, estimatedTime: 25 },
    { name: 'Santa Inês', deliveryFee: 5.00, estimatedTime: 25 },
    { name: 'Vila Nova', deliveryFee: 6.00, estimatedTime: 30 },
    { name: 'São Francisco', deliveryFee: 6.00, estimatedTime: 30 },
    { name: 'Zona Rural', deliveryFee: 8.00, estimatedTime: 40 },
    { name: 'Junco', deliveryFee: 7.00, estimatedTime: 35 },
    { name: 'Mocotó', deliveryFee: 7.00, estimatedTime: 35 },
  ]
  for (const b of bairros) {
    await prisma.neighborhood.upsert({
      where: { name: b.name },
      update: {},
      create: b,
    })
  }
  console.log(`🏘️ ${bairros.length} bairros criados`)

  // 3. Categorias
  const categorias = [
    { name: '🔥 Promoções & Campeões', slug: 'promocoes-campeoes', type: ProductType.ESPETO, color: '#DC2626' },
    { name: 'Meio Boi', slug: 'meio-boi', type: ProductType.ACOGUE, color: '#B22222' },
    { name: 'Frango', slug: 'frango', type: ProductType.ACOGUE, color: '#D2691E' },
    { name: 'Porco (Suíno)', slug: 'porco', type: ProductType.ACOGUE, color: '#CD853F' },
    { name: 'Carneiro (Ovino)', slug: 'carneiro', type: ProductType.ACOGUE, color: '#8B4513' },
    { name: 'Espetos Tradicionais', slug: 'espetos-tradicionais', type: ProductType.ESPETO, color: '#8B4513' },
    { name: 'Espetos Especiais', slug: 'espetos-especiais', type: ProductType.ESPETO, color: '#A0522D' },
    { name: 'Kits Compostos', slug: 'kits-compostos', type: ProductType.ESPETO, color: '#6B8E23' },
    { name: 'Acompanhamentos Premium', slug: 'acompanhamentos-premium', type: ProductType.ESPETO, color: '#B8860B' },
    { name: '⚡ Linha AirFryer', slug: 'linha-airfryer', type: ProductType.ESPETO, color: '#F59E0B' },
  ]
  const categoriasCriadas: Record<string, any> = {}
  for (const c of categorias) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    })
    categoriasCriadas[c.slug] = cat
  }
  console.log(`📂 ${categorias.length} categorias criadas`)

  // 4. Produtos - Açougue (com preço varejo, cliente cadastrado, % perda)
  const produtosAcougue = [
    // Bovino
    { name: 'Picanha Bovina', code: 'AC-001', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 74.90, precoCliente: 64.90, perda: 5, stock: 30 },
    { name: 'Alcatra', code: 'AC-002', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 54.90, precoCliente: 47.90, perda: 12, stock: 25 },
    { name: 'Contra-Filé', code: 'AC-003', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 68.90, precoCliente: 59.90, perda: 15, stock: 20 },
    { name: 'Coxão Mole', code: 'AC-004', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 42.90, precoCliente: 36.90, perda: 10, stock: 15 },
    { name: 'Patinho', code: 'AC-005', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 38.90, precoCliente: 33.90, perda: 8, stock: 20 },
    { name: 'Acém', code: 'AC-006', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 32.90, precoCliente: 28.90, perda: 18, stock: 15 },
    { name: 'Costela Bovina', code: 'AC-007', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 34.90, precoCliente: 29.90, perda: 30, stock: 25 },
    { name: 'Músculo', code: 'AC-008', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 28.90, precoCliente: 24.90, perda: 15, stock: 10 },
    { name: 'Carne Moída', code: 'AC-009', category: 'meio-boi', unit: UnitType.KG, precoVarejo: 24.90, precoCliente: 21.90, perda: 5, stock: 20 },
    // Frango
    { name: 'Peito de Frango com Osso', code: 'AC-010', category: 'frango', unit: UnitType.KG, precoVarejo: 14.90, precoCliente: 12.90, perda: 22, stock: 25 },
    { name: 'Filé de Peito de Frango', code: 'AC-011', category: 'frango', unit: UnitType.KG, precoVarejo: 18.90, precoCliente: 16.90, perda: 3, stock: 20 },
    { name: 'Coxa e Sobrecoxa de Frango', code: 'AC-012', category: 'frango', unit: UnitType.KG, precoVarejo: 12.90, precoCliente: 11.50, perda: 18, stock: 30 },
    { name: 'Meio da Asa / Tulipinha', code: 'AC-013', category: 'frango', unit: UnitType.KG, precoVarejo: 16.90, precoCliente: 14.90, perda: 12, stock: 15 },
    { name: 'Coração de Frango', code: 'AC-014', category: 'frango', unit: UnitType.KG, precoVarejo: 9.90, precoCliente: 8.90, perda: 5, stock: 20 },
    // Suíno
    { name: 'Pernil Suíno', code: 'AC-015', category: 'porco', unit: UnitType.KG, precoVarejo: 22.90, precoCliente: 19.90, perda: 16, stock: 20 },
    { name: 'Bisteca / Carré Suíno', code: 'AC-016', category: 'porco', unit: UnitType.KG, precoVarejo: 26.90, precoCliente: 23.90, perda: 20, stock: 15 },
    { name: 'Costelinha Suína', code: 'AC-017', category: 'porco', unit: UnitType.KG, precoVarejo: 18.90, precoCliente: 16.50, perda: 28, stock: 15 },
    { name: 'Lombo Suíno', code: 'AC-018', category: 'porco', unit: UnitType.KG, precoVarejo: 24.90, precoCliente: 21.90, perda: 8, stock: 12 },
    { name: 'Barriga / Panceta', code: 'AC-019', category: 'porco', unit: UnitType.KG, precoVarejo: 28.90, precoCliente: 25.90, perda: 10, stock: 10 },
    { name: 'Linguiça Toscana', code: 'AC-020', category: 'porco', unit: UnitType.KG, precoVarejo: 22.50, precoCliente: 20.50, perda: 2, stock: 25 },
    // Ovino
    { name: 'Pernil de Carneiro', code: 'AC-021', category: 'carneiro', unit: UnitType.KG, precoVarejo: 42.90, precoCliente: 38.90, perda: 20, stock: 10 },
    { name: 'Paleta de Carneiro', code: 'AC-022', category: 'carneiro', unit: UnitType.KG, precoVarejo: 38.90, precoCliente: 34.90, perda: 24, stock: 8 },
    { name: 'Carré de Carneiro', code: 'AC-023', category: 'carneiro', unit: UnitType.KG, precoVarejo: 58.90, precoCliente: 52.90, perda: 25, stock: 8 },
    { name: 'Costela de Carneiro', code: 'AC-024', category: 'carneiro', unit: UnitType.KG, precoVarejo: 45.90, precoCliente: 41.90, perda: 32, stock: 6 },
  ]

  for (const p of produtosAcougue) {
    await prisma.product.upsert({
      where: { code: p.code },
      update: {},
      create: {
        name: p.name,
        code: p.code,
        type: ProductType.ACOGUE,
        categoryId: categoriasCriadas[p.category].id,
        unit: p.unit,
        price: p.precoVarejo,
        precoClienteCadastrado: p.precoCliente,
        stock: p.stock,
        minStock: 5,
        percentualPerda: p.perda,
        active: true,
      },
    })
  }
  console.log(`🥩 ${produtosAcougue.length} produtos do Açougue criados`)

  // 5. Produtos - Espetos e Kits
  const produtosEspetos = [
    { name: 'Espeto de Carne', code: 'ES-001', category: 'espetos-tradicionais', unit: UnitType.UN, precoVarejo: 6.50, precoCliente: 5.50, perda: 0, stock: 200 },
    { name: 'Espeto de Frango', code: 'ES-002', category: 'espetos-tradicionais', unit: UnitType.UN, precoVarejo: 5.50, precoCliente: 4.50, perda: 0, stock: 200 },
    { name: 'Espeto de Coração', code: 'ES-003', category: 'espetos-tradicionais', unit: UnitType.UN, precoVarejo: 6.00, precoCliente: 5.00, perda: 0, stock: 150 },
    { name: 'Espeto de Linguiça Toscana', code: 'ES-004', category: 'espetos-tradicionais', unit: UnitType.UN, precoVarejo: 7.00, precoCliente: 6.00, perda: 0, stock: 150 },
    { name: 'Espeto de Queijo Coalho', code: 'ES-005', category: 'espetos-tradicionais', unit: UnitType.UN, precoVarejo: 7.50, precoCliente: 6.50, perda: 0, stock: 100 },
    { name: 'Espeto Medalhão de Frango com Bacon', code: 'ES-006', category: 'espetos-especiais', unit: UnitType.UN, precoVarejo: 9.50, precoCliente: 8.50, perda: 0, stock: 100 },
    { name: 'Espeto Misto (Carne + Frango)', code: 'ES-007', category: 'espetos-especiais', unit: UnitType.UN, precoVarejo: 8.00, precoCliente: 7.00, perda: 0, stock: 100 },
    { name: 'Espeto de Carneiro', code: 'ES-008', category: 'espetos-especiais', unit: UnitType.UN, precoVarejo: 10.50, precoCliente: 9.50, perda: 0, stock: 80 },
    { name: 'Kit Feijoada Completo', code: 'ES-009', category: 'kits-compostos', unit: UnitType.KG, precoVarejo: 45.00, precoCliente: 39.00, perda: 0, stock: 50 },
    { name: 'Kit Churrasco Misto', code: 'ES-010', category: 'kits-compostos', unit: UnitType.KG, precoVarejo: 55.00, precoCliente: 49.00, perda: 0, stock: 40 },
    // Produtos Acompanhamentos Premium - Pão de Alho
    { name: 'Pão de Alho Premium Tradicional (Pacote a Vácuo 3 Unid.)', code: 'PA-001', category: 'acompanhamentos-premium', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 14.50, precoUpsell: 12.90, perda: 0, stock: 60 },
    { name: 'Pão de Alho Premium com Bacon Crocante Tipo Torresmo (Pacote a Vácuo 3 Unid.)', code: 'PA-002', category: 'acompanhamentos-premium', unit: UnitType.PCT, precoVarejo: 17.90, precoCliente: 14.90, precoUpsell: 11.50, perda: 0, stock: 50 },
    { name: 'Combo Pronto "Churrasquinho no Pão de Alho"', code: 'PA-003', category: 'acompanhamentos-premium', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 15.90, precoUpsell: 14.50, perda: 0, stock: 40 },
    // Campeões de Venda - Promoções
    { name: 'Pacote Econômico "Mini Pão Recheado Dia a Dia" (5 Unid. a Vácuo)', code: 'CP-001', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 11.90, precoCliente: 10.90, precoUpsell: 9.90, perda: 0, stock: 80, destacado: true },
    { name: 'Combo Família "Café & Janta Garantidos" (10 Mini Pães + 1 Pão de Alho Bacon)', code: 'CP-002', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 36.90, precoCliente: 32.90, precoUpsell: 29.90, perda: 0, stock: 40, destacado: true },
    { name: 'Kit "Churrasquinho Express na AirFryer" (10 Espetos + 1 Pão de Alho Tradicional)', code: 'CP-003', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 49.90, precoCliente: 44.90, precoUpsell: 39.90, perda: 0, stock: 30, destacado: true },
    // 8 Novos Campeões de Venda
    { name: 'Combo Café da Manhã & Lanche "Pão de Alho + Café na AirFryer" (Pacote 6 Mini Pães Alho & Queijo)', code: 'CP-004', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 13.50, precoCliente: 11.90, precoUpsell: 10.90, perda: 0, stock: 60, destacado: true },
    { name: 'Mistura Rápida do Almoço "Bife de Alcatra / Contra-Filé Temperado na Bandeja (500g)"', code: 'CP-005', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 22.90, precoCliente: 19.90, precoUpsell: 17.90, perda: 0, stock: 50, destacado: true },
    { name: 'Combo Almoço de Domingo "Kit Feijoada Completa Família (2 Kg)"', code: 'CP-006', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 39.90, precoCliente: 34.90, precoUpsell: 31.90, perda: 0, stock: 30, destacado: true },
    { name: 'Lanche da Tarde "Pacote 5 Mini Pães Recheados com Carne Moída & Bacon"', code: 'CP-007', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 14.50, precoCliente: 12.90, precoUpsell: 11.50, perda: 0, stock: 70, destacado: true },
    { name: 'Janta Casal "4 Espetos Mistos + 1 Pacote Pão de Alho Bacon (3 Unid.)"', code: 'CP-008', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 34.90, precoCliente: 29.90, precoUpsell: 26.90, perda: 0, stock: 40, destacado: true },
    { name: 'Combo Galera / Jogo "20 Espetos Sortidos + 2 Pacotes Pão de Alho Tradicional"', code: 'CP-009', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 99.90, precoCliente: 89.90, precoUpsell: 79.90, perda: 0, stock: 20, destacado: true },
    { name: 'Kit Churrasco Completo "3 Kg de Carnes Selecionadas + 1 Pacote Pão de Alho Bacon"', code: 'CP-010', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 94.90, precoCliente: 84.90, precoUpsell: 74.90, perda: 0, stock: 15, destacado: true },
    { name: 'Caixa Atacado Revendedor "30 Espetos Mistos + 5 Pacotes Pão de Alho (15 Unid.)"', code: 'CP-011', category: 'promocoes-campeoes', unit: UnitType.PCT, precoVarejo: 169.90, precoCliente: 149.90, precoUpsell: 139.90, perda: 0, stock: 10, destacado: true },
    // 15 Produtos Linha AirFryer - Cafè da Manhã, Almoço, Lanche e Janta
    { name: 'AirFryer Manhã 1 — Pacote 6 Mini Pães de Alho & Queijo Cremoso', code: 'AF-001', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 13.50, precoCliente: 11.90, precoRevenda: 9.50, precoUpsell: 10.90, perda: 0, stock: 60, destacado: true },
    { name: 'AirFryer Manhã 2 — Pacote 5 Mini Pães Recheados com Carne Moída & Queijo', code: 'AF-002', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 13.90, precoCliente: 12.50, precoRevenda: 9.90, precoUpsell: 11.50, perda: 0, stock: 60, destacado: true },
    { name: 'AirFryer Manhã 3 — Pacote 4 Pães Sovados com Bacon Crocante & Requeijão', code: 'AF-003', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 14.90, precoCliente: 13.50, precoRevenda: 10.50, precoUpsell: 12.50, perda: 0, stock: 50, destacado: true },
    { name: 'AirFryer Almoço 1 — Bandeja Bife de Alcatra / Contra-Filé em Tiras Temperadas (500g)', code: 'AF-004', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 23.90, precoCliente: 20.90, precoRevenda: 17.90, precoUpsell: 21.90, perda: 0, stock: 40, destacado: true },
    { name: 'AirFryer Almoço 2 — Bandeja Filé de Peito de Frango em Cubos Temperados (500g)', code: 'AF-005', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 15.90, precoCliente: 13.90, precoRevenda: 11.50, precoUpsell: 13.50, perda: 0, stock: 50, destacado: true },
    { name: 'AirFryer Almoço 3 — Bandeja Tulipinha / Meio da Asa Temperada para Dourar (600g)', code: 'AF-006', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 14.90, precoRevenda: 12.50, precoUpsell: 14.50, perda: 0, stock: 40, destacado: true },
    { name: 'AirFryer Almoço 4 — Bandeja Costelinha Suína Temperada Especial (600g)', code: 'AF-007', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 18.90, precoCliente: 16.50, precoRevenda: 13.90, precoUpsell: 16.50, perda: 0, stock: 30, destacado: true },
    { name: 'AirFryer Lanche 1 — Pacote 5 Mini Pães Calabresa Acebolada & Parmesão', code: 'AF-008', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 13.50, precoCliente: 11.90, precoRevenda: 9.50, precoUpsell: 10.90, perda: 0, stock: 50, destacado: true },
    { name: 'AirFryer Lanche 2 — Bandeja Almôndegas Recheadas com Bacon (10 Unid. / 400g)', code: 'AF-009', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 14.90, precoRevenda: 12.00, precoUpsell: 14.50, perda: 0, stock: 40, destacado: true },
    { name: 'AirFryer Lanche 3 — Pacote 3 Pães de Alho Premium com Bacon Crocante (3 Unid.)', code: 'AF-010', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 17.90, precoCliente: 14.90, precoRevenda: 11.50, precoUpsell: 15.50, perda: 0, stock: 40, destacado: true },
    { name: 'AirFryer Lanche 4 — Bandeja Linguiça Toscana em Gomos Temperados (500g)', code: 'AF-011', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 14.90, precoCliente: 12.90, precoRevenda: 10.50, precoUpsell: 12.50, perda: 0, stock: 50, destacado: true },
    { name: 'AirFryer Janta 1 — Kit Individual "3 Espetos Mistos + 1 Pão de Alho Bacon"', code: 'AF-012', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 21.90, precoCliente: 18.90, precoRevenda: 15.00, precoUpsell: 19.50, perda: 0, stock: 30, destacado: true },
    { name: 'AirFryer Janta 2 — Kit Casal "6 Espetos Sortidos + 1 Pacote Pão de Alho (3 Unid.)"', code: 'AF-013', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 36.90, precoCliente: 32.90, precoRevenda: 26.90, precoUpsell: 32.50, perda: 0, stock: 25, destacado: true },
    { name: 'AirFryer Janta 3 — Bandeja Coração de Frango Temperado Especial (400g)', code: 'AF-014', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 17.90, precoCliente: 15.90, precoRevenda: 13.00, precoUpsell: 15.50, perda: 0, stock: 35, destacado: true },
    { name: 'AirFryer Janta 4 — Kit Família Noite "10 Espetos AirFryer + 2 Pacotes Pão de Alho"', code: 'AF-015', category: 'linha-airfryer', unit: UnitType.PCT, precoVarejo: 56.90, precoCliente: 49.90, precoRevenda: 41.90, precoUpsell: 52.50, perda: 0, stock: 20, destacado: true },
  ]

  for (const p of produtosEspetos) {
    await prisma.product.upsert({
      where: { code: p.code },
      update: {},
      create: {
        name: p.name,
        code: p.code,
        type: ProductType.ESPETO,
        categoryId: categoriasCriadas[p.category].id,
        unit: p.unit,
        price: p.precoVarejo,
        precoClienteCadastrado: p.precoCliente,
        precoPromocionalUpsell: p.precoUpsell || null,
        precoRevenda: p.precoRevenda || null,
        stock: p.stock,
        minStock: 10,
        percentualPerda: p.perda,
        active: true,
        destacado: p.destacado || false,
      },
    })
  }
  console.log(`🍢 ${produtosEspetos.length} produtos de Espetos/Kits criados`)

  // 6. Insumos (Matéria-Prima) - 22 insumos detalhados para fichas técnicas dos campeões
  const insumos = [
    { nome: 'Mini Pão Sovado (Unid.)', unidadeCompra: UnidadeCompra.UN, precoCompra: 0.45, fatorPerda: 0, estoqueAtual: 500, estoqueMinimoAlerta: 100 },
    { nome: 'Pão Sovado Tradicional (Unid.)', unidadeCompra: UnidadeCompra.UN, precoCompra: 0.85, fatorPerda: 0, estoqueAtual: 300, estoqueMinimoAlerta: 50 },
    { nome: 'Maionese Profissional', unidadeCompra: UnidadeCompra.KG, precoCompra: 14.00, fatorPerda: 0, estoqueAtual: 10, estoqueMinimoAlerta: 2 },
    { nome: 'Queijo Parmesão Ralado', unidadeCompra: UnidadeCompra.KG, precoCompra: 55.00, fatorPerda: 0, estoqueAtual: 5, estoqueMinimoAlerta: 1 },
    { nome: 'Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)', unidadeCompra: UnidadeCompra.KG, precoCompra: 23.00, fatorPerda: 0, estoqueAtual: 3, estoqueMinimoAlerta: 1 },
    { nome: 'Carne Moída Temperada (Acém/Recortes)', unidadeCompra: UnidadeCompra.KG, precoCompra: 24.00, fatorPerda: 5, estoqueAtual: 20, estoqueMinimoAlerta: 5 },
    { nome: 'Bacon Torrado Crocante (Aparas)', unidadeCompra: UnidadeCompra.KG, precoCompra: 28.00, fatorPerda: 15, estoqueAtual: 12, estoqueMinimoAlerta: 3 },
    { nome: 'Alcatra / Contra-Filé Bovino Limpo', unidadeCompra: UnidadeCompra.KG, precoCompra: 36.90, fatorPerda: 10, estoqueAtual: 50, estoqueMinimoAlerta: 10 },
    { nome: 'Peito de Frango Limpo', unidadeCompra: UnidadeCompra.KG, precoCompra: 19.50, fatorPerda: 5, estoqueAtual: 40, estoqueMinimoAlerta: 8 },
    { nome: 'Coxa e Sobrecoxa / Asa de Frango', unidadeCompra: UnidadeCompra.KG, precoCompra: 13.90, fatorPerda: 12, estoqueAtual: 40, estoqueMinimoAlerta: 10 },
    { nome: 'Linguiça Calabresa', unidadeCompra: UnidadeCompra.KG, precoCompra: 22.50, fatorPerda: 2, estoqueAtual: 40, estoqueMinimoAlerta: 8 },
    { nome: 'Linguiça Toscana', unidadeCompra: UnidadeCompra.KG, precoCompra: 19.90, fatorPerda: 2, estoqueAtual: 40, estoqueMinimoAlerta: 8 },
    { nome: 'Pernil Suíno', unidadeCompra: UnidadeCompra.KG, precoCompra: 18.50, fatorPerda: 12, estoqueAtual: 35, estoqueMinimoAlerta: 8 },
    { nome: 'Costelinha / Osso Suíno', unidadeCompra: UnidadeCompra.KG, precoCompra: 17.90, fatorPerda: 25, estoqueAtual: 25, estoqueMinimoAlerta: 5 },
    { nome: 'Charque / Carne Seca', unidadeCompra: UnidadeCompra.KG, precoCompra: 38.00, fatorPerda: 3, estoqueAtual: 20, estoqueMinimoAlerta: 4 },
    { nome: 'Feijão Preto', unidadeCompra: UnidadeCompra.KG, precoCompra: 8.50, fatorPerda: 0, estoqueAtual: 60, estoqueMinimoAlerta: 10 },
    { nome: 'Coração de Frango', unidadeCompra: UnidadeCompra.KG, precoCompra: 26.00, fatorPerda: 5, estoqueAtual: 20, estoqueMinimoAlerta: 5 },
    { nome: 'Palito de Bambu', unidadeCompra: UnidadeCompra.UN, precoCompra: 0.08, fatorPerda: 0, estoqueAtual: 5000, estoqueMinimoAlerta: 500 },
    { nome: 'Embalagem a Vácuo + Etiqueta', unidadeCompra: UnidadeCompra.UN, precoCompra: 0.55, fatorPerda: 0, estoqueAtual: 1000, estoqueMinimoAlerta: 100 },
    { nome: 'Bandeja + Filme PVC / Saco Kit', unidadeCompra: UnidadeCompra.UN, precoCompra: 0.65, fatorPerda: 0, estoqueAtual: 500, estoqueMinimoAlerta: 100 },
  ]
  const insumosCriados: Record<string, any> = {}
  for (const ins of insumos) {
    const perda = ins.fatorPerda / 100
    const custoReal = ins.precoCompra / (1 - perda)
    const created = await prisma.insumo.create({
      data: {
        nome: ins.nome,
        unidadeCompra: ins.unidadeCompra,
        precoCompra: ins.precoCompra,
        fatorPerdaPercentual: ins.fatorPerda,
        custoRealPorUnidade: custoReal,
        estoqueAtual: ins.estoqueAtual || 0,
        estoqueMinimoAlerta: ins.estoqueMinimoAlerta || 0,
        custoMedioKg: custoReal,
      },
    })
    insumosCriados[ins.nome] = created
  }
  console.log(`🥩 ${insumos.length} insumos criados`)

  // Vincular insumo Alcatra ao produto de estoque
  const prodAlcatra = await prisma.product.findUnique({ where: { code: 'AC-002' } })
  if (prodAlcatra) {
    await prisma.insumo.update({
      where: { id: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id },
      data: { produtoEstoqueId: prodAlcatra.id },
    })
  }

  // 7. Ficha Técnica: Espeto de Carne com Bacon
  const prodEspetoCarne = await prisma.product.findUnique({ where: { code: 'ES-001' } })
  if (prodEspetoCarne) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodEspetoCarne.id },
      update: {},
      create: {
        produtoId: prodEspetoCarne.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    // Remover itens existentes e recriar
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 0.120
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.025
    const custoPalito = insumosCriados['Palito de Bambu'].custoRealPorUnidade * 1
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoAlcatra + custoBacon + custoPalito + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 120, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 20, quantidadeBaixaEstoque: 25, margemSegurancaPercentual: 25, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Palito de Bambu'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPalito },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodEspetoCarne.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Espeto de Carne com Bacon — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 8. Ficha Técnica: Kit Feijoada Completo
  const prodKitFeijoada = await prisma.product.findUnique({ where: { code: 'ES-009' } })
  if (prodKitFeijoada) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodKitFeijoada.id },
      update: {},
      create: {
        produtoId: prodKitFeijoada.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    // Remover itens existentes e recriar
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoFeijao = insumosCriados['Feijão Preto'].custoRealPorUnidade * 0.500
    const custoLinguiça = insumosCriados['Linguiça Calabresa'].custoRealPorUnidade * 0.300
    const custoOsso = insumosCriados['Costelinha / Osso Suíno'].custoRealPorUnidade * 0.300
    const custoCharque = insumosCriados['Charque / Carne Seca'].custoRealPorUnidade * 0.250
    const custoBaconKit = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.100
    const custoEmbalagemKit = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoFeijao + custoLinguiça + custoOsso + custoCharque + custoBaconKit + custoEmbalagemKit
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Feijão Preto'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 550, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFeijao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Linguiça Calabresa'].id, quantidadeNominal: 300, quantidadeBaixaEstoque: 330, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoLinguiça },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Costelinha / Osso Suíno'].id, quantidadeNominal: 300, quantidadeBaixaEstoque: 360, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoOsso },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Charque / Carne Seca'].id, quantidadeNominal: 250, quantidadeBaixaEstoque: 275, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCharque },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBaconKit },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagemKit },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodKitFeijoada.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Kit Feijoada Completo — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 9. Ficha Técnica: Pão de Alho Premium Tradicional (3 unidades a vácuo)
  const prodPaoTradicional = await prisma.product.findUnique({ where: { code: 'PA-001' } })
  if (prodPaoTradicional) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodPaoTradicional.id },
      update: {},
      create: {
        produtoId: prodPaoTradicional.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 50,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoPao = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoPao + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 50 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 44, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    console.log(`📋 Ficha: Pão de Alho Premium Tradicional — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 10. Ficha Técnica: Pão de Alho Premium com Bacon Crocante Tipo Torresmo (3 unidades a vácuo)
  const prodPaoBacon = await prisma.product.findUnique({ where: { code: 'PA-002' } })
  if (prodPaoBacon) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodPaoBacon.id },
      update: {},
      create: {
        produtoId: prodPaoBacon.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 50,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoPao = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.045
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoPao + custoMaionese + custoParmesao + custoTempero + custoBacon + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 50 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 44, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 45, quantidadeBaixaEstoque: 50, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    console.log(`📋 Ficha: Pão de Alho Premium com Bacon — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 11. Ficha Técnica: Combo Pronto "Churrasquinho no Pão de Alho" (1 pão + 1 espeto)
  const prodCombo = await prisma.product.findUnique({ where: { code: 'PA-003' } })
  if (prodCombo) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCombo.id },
      update: {},
      create: {
        produtoId: prodCombo.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    // Vincular ao próprio produto Pão de Alho Tradicional (PA-001) e a um espeto (ES-001)
    const prodPao = await prisma.product.findUnique({ where: { code: 'PA-001' } })
    const prodEspeto = await prisma.product.findUnique({ where: { code: 'ES-001' } })
    const precoPao = prodPao?.precoClienteCadastrado ?? prodPao?.price ?? 14.50
    const precoEspeto = prodEspeto?.precoClienteCadastrado ?? prodEspeto?.price ?? 6.50
    const custoTotal = precoPao + precoEspeto
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCombo.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Combo Churrasquinho no Pão de Alho — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 1. Ficha Técnica: Pacote Econômico "Mini Pão Recheado Dia a Dia" (5 Unid. a Vácuo)
  const prodCP001 = await prisma.product.findUnique({ where: { code: 'CP-001' } })
  if (prodCP001) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP001.id },
      update: {},
      create: {
        produtoId: prodCP001.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 5
    const custoCarneMoida = insumosCriados['Carne Moída Temperada (Acém/Recortes)'].custoRealPorUnidade * 0.100
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.035
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.012
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoCarneMoida + custoMaionese + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 5, quantidadeBaixaEstoque: 5, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Carne Moída Temperada (Acém/Recortes)'].id, quantidadeNominal: 90, quantidadeBaixaEstoque: 100, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCarneMoida },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 30, quantidadeBaixaEstoque: 35, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 10, quantidadeBaixaEstoque: 12, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP001.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Pacote Econômico Mini Pão Recheado — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 2. Ficha Técnica: Combo Família "Café & Janta Garantidos" (10 Mini Pães + 1 Pct Pão de Alho Bacon)
  const prodCP002 = await prisma.product.findUnique({ where: { code: 'CP-002' } })
  if (prodCP002) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP002.id },
      update: {},
      create: {
        produtoId: prodCP002.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 10
    const custoCarneMoida = insumosCriados['Carne Moída Temperada (Acém/Recortes)'].custoRealPorUnidade * 0.200
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.110
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.045
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.050
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 3
    const custoTotal = custoMiniPao + custoCarneMoida + custoPaoSovado + custoMaionese + custoParmesao + custoBacon + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 10, quantidadeBaixaEstoque: 10, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Carne Moída Temperada (Acém/Recortes)'].id, quantidadeNominal: 180, quantidadeBaixaEstoque: 200, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCarneMoida },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 45, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 45, quantidadeBaixaEstoque: 50, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP002.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Combo Família Café & Janta — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 14. Ficha Técnica: Kit "Churrasquinho Express na AirFryer" (10 Espetos + 1 Pão de Alho Tradicional)
  const prodCP003 = await prisma.product.findUnique({ where: { code: 'CP-003' } })
  if (prodCP003) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP003.id },
      update: {},
      create: {
        produtoId: prodCP003.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 0.600
    const custoFrango = insumosCriados['Peito de Frango Limpo'].custoRealPorUnidade * 0.600
    const custoPalito = insumosCriados['Palito de Bambu'].custoRealPorUnidade * 10
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 2
    const custoTotal = custoAlcatra + custoFrango + custoPalito + custoPaoSovado + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 600, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Peito de Frango Limpo'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 600, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFrango },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Palito de Bambu'].id, quantidadeNominal: 10, quantidadeBaixaEstoque: 10, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPalito },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 44, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 2, quantidadeBaixaEstoque: 2, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP003.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Kit Churrasquinho Express AirFryer — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 4. Ficha Técnica: Combo Café & Lanche "Pacote 6 Mini Pães Alho & Queijo"
  const prodCP004 = await prisma.product.findUnique({ where: { code: 'CP-004' } })
  if (prodCP004) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP004.id },
      update: {},
      create: {
        produtoId: prodCP004.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 6
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 6, quantidadeBaixaEstoque: 6, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 90, quantidadeBaixaEstoque: 100, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 35, quantidadeBaixaEstoque: 40, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP004.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Combo Café & Lanche Pacote 6 Mini Pães — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 5. Ficha Técnica: Mistura Rápida Almoço "Bife Alcatra / Contra-Filé Temperado (500g)"
  const prodCP005 = await prisma.product.findUnique({ where: { code: 'CP-005' } })
  if (prodCP005) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP005.id },
      update: {},
      create: {
        produtoId: prodCP005.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoCarne = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 0.550
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.020
    const custoBandeja = insumosCriados['Bandeja + Filme PVC / Saco Kit'].custoRealPorUnidade * 1
    const custoTotal = custoCarne + custoTempero + custoBandeja
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 550, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCarne },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 20, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bandeja + Filme PVC / Saco Kit'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoBandeja },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP005.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Mistura Rápida Almoço Bife Temperado — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 6. Ficha Técnica: Combo Almoço de Domingo "Kit Feijoada Completa Família (2 Kg)"
  const prodCP006 = await prisma.product.findUnique({ where: { code: 'CP-006' } })
  if (prodCP006) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP006.id },
      update: {},
      create: {
        produtoId: prodCP006.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoFeijao = insumosCriados['Feijão Preto'].custoRealPorUnidade * 1.000
    const custoLinguiça = insumosCriados['Linguiça Calabresa'].custoRealPorUnidade * 0.370
    const custoOsso = insumosCriados['Costelinha / Osso Suíno'].custoRealPorUnidade * 0.380
    const custoCharque = insumosCriados['Charque / Carne Seca'].custoRealPorUnidade * 0.215
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.110
    const custoEmbalagem = insumosCriados['Bandeja + Filme PVC / Saco Kit'].custoRealPorUnidade * 1
    const custoTotal = custoFeijao + custoLinguiça + custoOsso + custoCharque + custoBacon + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Feijão Preto'].id, quantidadeNominal: 1000, quantidadeBaixaEstoque: 1000, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFeijao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Linguiça Calabresa'].id, quantidadeNominal: 350, quantidadeBaixaEstoque: 370, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoLinguiça },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Costelinha / Osso Suíno'].id, quantidadeNominal: 350, quantidadeBaixaEstoque: 380, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoOsso },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Charque / Carne Seca'].id, quantidadeNominal: 200, quantidadeBaixaEstoque: 215, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCharque },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bandeja + Filme PVC / Saco Kit'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP006.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Kit Feijoada Completa Família — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 7. Ficha Técnica: Lanche da Tarde "Pacote 5 Mini Pães Carne Moída & Bacon"
  const prodCP007 = await prisma.product.findUnique({ where: { code: 'CP-007' } })
  if (prodCP007) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP007.id },
      update: {},
      create: {
        produtoId: prodCP007.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 5
    const custoCarneMoida = insumosCriados['Carne Moída Temperada (Acém/Recortes)'].custoRealPorUnidade * 0.115
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.045
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.010
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoCarneMoida + custoBacon + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 5, quantidadeBaixaEstoque: 5, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Carne Moída Temperada (Acém/Recortes)'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 115, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCarneMoida },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 45, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 10, quantidadeBaixaEstoque: 11, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP007.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Pacote 5 Mini Pães Carne Moída & Bacon — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 8. Ficha Técnica: Janta Casal "4 Espetos Mistos + 1 Pct Pão de Alho Bacon (3 Unid.)"
  const prodCP008 = await prisma.product.findUnique({ where: { code: 'CP-008' } })
  if (prodCP008) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP008.id },
      update: {},
      create: {
        produtoId: prodCP008.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 0.240
    const custoFrango = insumosCriados['Peito de Frango Limpo'].custoRealPorUnidade * 0.240
    const custoPalito = insumosCriados['Palito de Bambu'].custoRealPorUnidade * 4
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.045
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 2
    const custoTotal = custoAlcatra + custoFrango + custoPalito + custoPaoSovado + custoMaionese + custoParmesao + custoBacon + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 200, quantidadeBaixaEstoque: 240, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Peito de Frango Limpo'].id, quantidadeNominal: 200, quantidadeBaixaEstoque: 240, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFrango },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Palito de Bambu'].id, quantidadeNominal: 4, quantidadeBaixaEstoque: 4, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPalito },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 44, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 45, quantidadeBaixaEstoque: 50, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 2, quantidadeBaixaEstoque: 2, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP008.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Janta Casal 4 Espetos Mistos + Pão de Alho Bacon — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 9. Ficha Técnica: Combo Galera / Jogo "20 Espetos Sortidos + 2 Pct Pão de Alho Tradicional"
  const prodCP009 = await prisma.product.findUnique({ where: { code: 'CP-009' } })
  if (prodCP009) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP009.id },
      update: {},
      create: {
        produtoId: prodCP009.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 0.960
    const custoFrango = insumosCriados['Peito de Frango Limpo'].custoRealPorUnidade * 0.720
    const custoLinguiça = insumosCriados['Linguiça Toscana'].custoRealPorUnidade * 0.330
    const custoCoração = insumosCriados['Coração de Frango'].custoRealPorUnidade * 0.360
    const custoPalito = insumosCriados['Palito de Bambu'].custoRealPorUnidade * 20
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 6
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.200
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.080
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.030
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 3
    const custoTotal = custoAlcatra + custoFrango + custoLinguiça + custoCoração + custoPalito + custoPaoSovado + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 800, quantidadeBaixaEstoque: 960, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Peito de Frango Limpo'].id, quantidadeNominal: 600, quantidadeBaixaEstoque: 720, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFrango },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Linguiça Toscana'].id, quantidadeNominal: 300, quantidadeBaixaEstoque: 330, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoLinguiça },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Coração de Frango'].id, quantidadeNominal: 300, quantidadeBaixaEstoque: 360, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCoração },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Palito de Bambu'].id, quantidadeNominal: 20, quantidadeBaixaEstoque: 20, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPalito },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 6, quantidadeBaixaEstoque: 6, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 200, quantidadeBaixaEstoque: 220, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 80, quantidadeBaixaEstoque: 88, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 30, quantidadeBaixaEstoque: 33, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP009.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Combo Galera 20 Espetos Sortidos + 2 Pct Pão de Alho — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 10. Ficha Técnica: Kit Churrasco Completo "3 Kg Carnes Selecionadas + 1 Pct Pão de Alho Bacon"
  const prodCP010 = await prisma.product.findUnique({ where: { code: 'CP-010' } })
  if (prodCP010) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP010.id },
      update: {},
      create: {
        produtoId: prodCP010.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 40,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 1.050
    const custoFrango = insumosCriados['Coxa e Sobrecoxa / Asa de Frango'].custoRealPorUnidade * 1.050
    const custoLinguiça = insumosCriados['Linguiça Toscana'].custoRealPorUnidade * 0.520
    const custoPernil = insumosCriados['Pernil Suíno'].custoRealPorUnidade * 0.530
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 3
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.040
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.045
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 2
    const custoTotal = custoAlcatra + custoFrango + custoLinguiça + custoPernil + custoPaoSovado + custoMaionese + custoParmesao + custoBacon + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 40 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 1000, quantidadeBaixaEstoque: 1050, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Coxa e Sobrecoxa / Asa de Frango'].id, quantidadeNominal: 1000, quantidadeBaixaEstoque: 1050, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFrango },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Linguiça Toscana'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 520, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoLinguiça },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pernil Suíno'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 530, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoPernil },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 3, quantidadeBaixaEstoque: 3, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 110, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 40, quantidadeBaixaEstoque: 44, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 45, quantidadeBaixaEstoque: 50, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 2, quantidadeBaixaEstoque: 2, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP010.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Kit Churrasco Completo 3 Kg Carnes + Pão de Alho Bacon — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 11. Ficha Técnica: Caixa Atacado Revendedor "30 Espetos Mistos + 5 Pct Pão de Alho (15 Unid.)"
  const prodCP011 = await prisma.product.findUnique({ where: { code: 'CP-011' } })
  if (prodCP011) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodCP011.id },
      update: {},
      create: {
        produtoId: prodCP011.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 35,
        custosFixosPercentual: 8,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoAlcatra = insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].custoRealPorUnidade * 1.800
    const custoFrango = insumosCriados['Peito de Frango Limpo'].custoRealPorUnidade * 1.800
    const custoPalito = insumosCriados['Palito de Bambu'].custoRealPorUnidade * 30
    const custoPaoSovado = insumosCriados['Pão Sovado Tradicional (Unid.)'].custoRealPorUnidade * 15
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.500
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.200
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.075
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 6
    const custoTotal = custoAlcatra + custoFrango + custoPalito + custoPaoSovado + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 35 / 100
    const fixos = 8 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id, quantidadeNominal: 1500, quantidadeBaixaEstoque: 1800, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoAlcatra },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Peito de Frango Limpo'].id, quantidadeNominal: 1500, quantidadeBaixaEstoque: 1800, margemSegurancaPercentual: 20, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoFrango },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Palito de Bambu'].id, quantidadeNominal: 30, quantidadeBaixaEstoque: 30, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPalito },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Pão Sovado Tradicional (Unid.)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 15, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoPaoSovado },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 500, quantidadeBaixaEstoque: 550, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 200, quantidadeBaixaEstoque: 220, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 75, quantidadeBaixaEstoque: 83, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 6, quantidadeBaixaEstoque: 6, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodCP011.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: Caixa Atacado Revendedor 30 Espetos Mistos + 5 Pct Pão de Alho — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 12. Ficha Técnica: AirFryer Manhã 1 — Pacote 6 Mini Pães de Alho & Queijo Cremoso (AF-001)
  const prodAF001 = await prisma.product.findUnique({ where: { code: 'AF-001' } })
  if (prodAF001) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodAF001.id },
      update: {},
      create: {
        produtoId: prodAF001.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 6
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.100
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.035
    const custoTempero = insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].custoRealPorUnidade * 0.015
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoMaionese + custoParmesao + custoTempero + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 6, quantidadeBaixaEstoque: 6, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 90, quantidadeBaixaEstoque: 100, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 35, quantidadeBaixaEstoque: 40, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Tempero Seco (Salsa, Alho, Cebola, Ajinomoto)'].id, quantidadeNominal: 15, quantidadeBaixaEstoque: 17, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoTempero },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodAF001.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: AirFryer Manhã 1 — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 13. Ficha Técnica: AirFryer Manhã 2 — Pacote 5 Mini Pães Recheados com Carne Moída & Queijo (AF-002)
  const prodAF002 = await prisma.product.findUnique({ where: { code: 'AF-002' } })
  if (prodAF002) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodAF002.id },
      update: {},
      create: {
        produtoId: prodAF002.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 5
    const custoCarneMoida = insumosCriados['Carne Moída Temperada (Acém/Recortes)'].custoRealPorUnidade * 0.115
    const custoMaionese = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.035
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.025
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoCarneMoida + custoMaionese + custoParmesao + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 5, quantidadeBaixaEstoque: 5, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Carne Moída Temperada (Acém/Recortes)'].id, quantidadeNominal: 100, quantidadeBaixaEstoque: 115, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoCarneMoida },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 35, quantidadeBaixaEstoque: 40, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaionese },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 25, quantidadeBaixaEstoque: 28, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodAF002.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: AirFryer Manhã 2 — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 14. Ficha Técnica: AirFryer Manhã 3 — Pacote 4 Pães Sovados com Bacon Crocante & Requeijão (AF-003)
  const prodAF003 = await prisma.product.findUnique({ where: { code: 'AF-003' } })
  if (prodAF003) {
    const ficha = await prisma.fichaTecnica.upsert({
      where: { produtoId: prodAF003.id },
      update: {},
      create: {
        produtoId: prodAF003.id,
        rendimentoQuantidade: 1,
        margemLucroDesejada: 45,
        custosFixosPercentual: 10,
      },
    })
    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: ficha.id } })
    const custoMiniPao = insumosCriados['Mini Pão Sovado (Unid.)'].custoRealPorUnidade * 4
    const custoBacon = insumosCriados['Bacon Torrado Crocante (Aparas)'].custoRealPorUnidade * 0.055
    const custoMaioneseRequeijao = insumosCriados['Maionese Profissional'].custoRealPorUnidade * 0.060
    const custoParmesao = insumosCriados['Queijo Parmesão Ralado'].custoRealPorUnidade * 0.020
    const custoEmbalagem = insumosCriados['Embalagem a Vácuo + Etiqueta'].custoRealPorUnidade * 1
    const custoTotal = custoMiniPao + custoBacon + custoMaioneseRequeijao + custoParmesao + custoEmbalagem
    const custoUnitario = custoTotal / 1
    const margem = 45 / 100
    const fixos = 10 / 100
    const precoSugerido = custoUnitario / (1 - margem - fixos)
    await prisma.itemFichaTecnica.createMany({
      data: [
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Mini Pão Sovado (Unid.)'].id, quantidadeNominal: 4, quantidadeBaixaEstoque: 4, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoMiniPao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Bacon Torrado Crocante (Aparas)'].id, quantidadeNominal: 50, quantidadeBaixaEstoque: 55, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoBacon },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Maionese Profissional'].id, quantidadeNominal: 60, quantidadeBaixaEstoque: 66, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoMaioneseRequeijao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Queijo Parmesão Ralado'].id, quantidadeNominal: 20, quantidadeBaixaEstoque: 22, margemSegurancaPercentual: 10, unidadeUso: UnidadeUso.G, custoCalculadoItem: custoParmesao },
        { fichaTecnicaId: ficha.id, insumoId: insumosCriados['Embalagem a Vácuo + Etiqueta'].id, quantidadeNominal: 1, quantidadeBaixaEstoque: 1, margemSegurancaPercentual: 0, unidadeUso: UnidadeUso.UN, custoCalculadoItem: custoEmbalagem },
      ],
    })
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: { custoTotalProducao: custoTotal, custoUnitario, precoVendaSugerido: precoSugerido },
    })
    await prisma.product.update({
      where: { id: prodAF003.id },
      data: { custoProducao: custoUnitario, price: precoSugerido },
    })
    console.log(`📋 Ficha: AirFryer Manhã 3 — Custo R$ ${custoUnitario.toFixed(2)}, Preço Sugerido R$ ${precoSugerido.toFixed(2)}`)
  }

  // 15. Configurações de Marketing
  const marketingConfigs = [
    { chave: 'pao-alho-premium-banner-ativo', valor: 'true', descricao: 'Exibe banner do Pão de Alho Premium na Home' },
    { chave: 'pao-alho-premium-foto-url', valor: 'https://images.unsplash.com/photo-1559338352-14d3c790909b?w=800&q=80', descricao: 'URL da foto do Pão de Alho Premium' },
    { chave: 'pao-alho-premium-preco-upsell', valor: '12.90', descricao: 'Preço promocional "Compre Junto"' },
    { chave: 'taxa-operacional-item', valor: '1.99', descricao: 'Taxa operacional por item vendido (por linha de pedido)' },
    { chave: 'pedido-minimo-valor', valor: '25.00', descricao: 'Valor mínimo de pedido online (site/Delivery)' },
  ]
  for (const mc of marketingConfigs) {
    await prisma.marketingConfig.upsert({
      where: { chave: mc.chave },
      update: { valor: mc.valor, descricao: mc.descricao },
      create: { chave: mc.chave, valor: mc.valor, descricao: mc.descricao },
    })
  }
  console.log(`📢 ${marketingConfigs.length} configurações de marketing criadas`)

  // 12. Fornecedores de exemplo
  const fornecedores = [
    {
      razaoSocial: 'Frigorífico Regional CE Ltda',
      nomeFantasia: 'Frigorífico Regional',
      cnpjCpf: '07.123.456/0001-89',
      inscricaoEstadual: '123456789',
      categoriaFornecimento: 'Bovino / Meio Boi',
      nomeContato: 'Carlos Almeida',
      telefoneWhatsapp: '85999887766',
      telefoneSecundario: '8534221100',
      email: 'comercial@frigorificoregional.com.br',
      cidade: 'Pentecoste',
      estado: 'CE',
      enderecoCompleto: 'Zona Industrial, Quadra 10, Lote 5 - Pentecoste - CE',
      prazoPagamentoPadrao: '14/28 dias',
      chavePixFornecedor: '07.123.456/0001-89',
      observacoes: 'Melhor rendimento de carcaça, entrega às terças e sextas em Pentecoste. Carne sempre resfriada.',
      ativo: true,
    },
    {
      razaoSocial: 'Distribuidora de Aves & Suínos Nordeste',
      nomeFantasia: 'Aves & Suínos Nordeste',
      cnpjCpf: '11.987.654/0001-32',
      inscricaoEstadual: '987654321',
      categoriaFornecimento: 'Frango',
      nomeContato: 'Mariana Souza',
      telefoneWhatsapp: '85988776655',
      telefoneSecundario: null,
      email: 'vendas@avesesuinos.com.br',
      cidade: 'Fortaleza',
      estado: 'CE',
      enderecoCompleto: 'Av. das Indústrias, 450 - Fortaleza - CE',
      prazoPagamentoPadrao: 'À Vista / PIX',
      chavePixFornecedor: 'vendas@avesesuinos.com.br',
      observacoes: 'Frango resfriado, entregas segundas e quartas. Qualidade consistente.',
      ativo: true,
    },
    {
      razaoSocial: 'Casa das Embalagens & Temperos',
      nomeFantasia: 'Embalagens & Temperos',
      cnpjCpf: '22.111.222/0001-10',
      inscricaoEstadual: '112233445',
      categoriaFornecimento: 'Embalagens & Vácuo',
      nomeContato: 'Roberto Lima',
      telefoneWhatsapp: '85977665544',
      telefoneSecundario: '8534112233',
      email: 'roberto@embalagestemperos.com.br',
      cidade: 'Pentecoste',
      estado: 'CE',
      enderecoCompleto: 'Centro Comercial, Loja 12 - Pentecoste - CE',
      prazoPagamentoPadrao: '7 dias',
      chavePixFornecedor: '85977665544',
      observacoes: 'Embalagens a vácuo de qualidade, temperos frescos. Entrega rápida em Pentecoste.',
      ativo: true,
    },
  ]

  const fornecedoresCriados: Record<string, any> = {}
  for (const f of fornecedores) {
    const created = await prisma.fornecedor.upsert({
      where: { cnpjCpf: f.cnpjCpf },
      update: f,
      create: f,
    })
    fornecedoresCriados[f.cnpjCpf] = created
  }
  console.log(`🏢 ${fornecedores.length} fornecedores criados/atualizados`)

  // Vincular insumos aos fornecedores
  // Alcatra Limpa -> Frigorífico Regional
  const insumoAlcatra = await prisma.insumo.findFirst({ where: { nome: 'Alcatra Limpa' } })
  if (insumoAlcatra && fornecedoresCriados['07.123.456/0001-89']) {
    await prisma.insumo.update({
      where: { id: insumoAlcatra.id },
      data: { fornecedorId: fornecedoresCriados['07.123.456/0001-89'].id },
    })
  }
  // Bacon -> Frigorífico Regional
  const insumoBacon = await prisma.insumo.findFirst({ where: { nome: 'Bacon' } })
  if (insumoBacon && fornecedoresCriados['07.123.456/0001-89']) {
    await prisma.insumo.update({
      where: { id: insumoBacon.id },
      data: { fornecedorId: fornecedoresCriados['07.123.456/0001-89'].id },
    })
  }
  // Linguiça Calabresa -> Aves & Suínos Nordeste
  const insumoLinguiça = await prisma.insumo.findFirst({ where: { nome: 'Linguiça Calabresa' } })
  if (insumoLinguiça && fornecedoresCriados['11.987.654/0001-32']) {
    await prisma.insumo.update({
      where: { id: insumoLinguiça.id },
      data: { fornecedorId: fornecedoresCriados['11.987.654/0001-32'].id },
    })
  }
  // Embalagem a Vácuo -> Casa das Embalagens
  const insumoEmbalagem = await prisma.insumo.findFirst({ where: { nome: 'Embalagem a Vácuo + Etiqueta Premium' } })
  if (insumoEmbalagem && fornecedoresCriados['22.111.222/0001-10']) {
    await prisma.insumo.update({
      where: { id: insumoEmbalagem.id },
      data: { fornecedorId: fornecedoresCriados['22.111.222/0001-10'].id },
    })
  }
  // Feijão Preto -> Casa das Embalagens (Temperos)
  const insumoFeijao = await prisma.insumo.findFirst({ where: { nome: 'Feijão Preto' } })
  if (insumoFeijao && fornecedoresCriados['22.111.222/0001-10']) {
    await prisma.insumo.update({
      where: { id: insumoFeijao.id },
      data: { fornecedorId: fornecedoresCriados['22.111.222/0001-10'].id },
    })
  }

  console.log('🔗 Insumos vinculados aos fornecedores')

  console.log('✅ Seed concluído com sucesso!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })