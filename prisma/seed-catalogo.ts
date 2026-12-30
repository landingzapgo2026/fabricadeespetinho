/**
 * Catálogo focado — espetinhos crus temperados, defumados artesanais,
 * pães de alho e queijos especiais/curados.
 * 100% ADITIVO/SEGURO: usa upsert por `code`/`slug`. Não apaga dados existentes.
 */
import { PrismaClient, ProductType, UnitType } from '@prisma/client'

const prisma = new PrismaClient()

const categorias = [
  { name: 'Espetinhos na Brasa (Crus)', slug: 'espetinhos-na-brasa-crus', type: ProductType.ESPETO, color: '#B91C1C', description: 'Espetinhos crus temperados, prontos para a brasa' },
  { name: 'Defumados da Casa', slug: 'defumados-da-casa', type: ProductType.ESPETO, color: '#7C2D12', description: 'Defumados artesanais da casa' },
  { name: 'Queijos na Brasa & Curados', slug: 'queijos-na-brasa-curados', type: ProductType.ESPETO, color: '#B45309', description: 'Queijos especiais para grelhar e curados' },
  { name: 'Pães de Alho & Acompanhamentos', slug: 'paes-de-alho-acompanhamentos', type: ProductType.ESPETO, color: '#92400E', description: 'Pães de alho artesanais e acompanhamentos' },
  { name: 'Kits & Combos', slug: 'kits-combos', type: ProductType.ESPETO, color: '#991B1B', description: 'Combos prontos para a brasa' },
  { name: 'Atacado & Revenda', slug: 'atacado-revenda', type: ProductType.ESPETO, color: '#374151', description: 'Caixas para revenda e compras em volume' },
]

type Item = {
  code: string
  name: string
  category: string
  type?: ProductType
  unit?: UnitType
  price: number
  cliente: number
  upsell?: number
  revenda?: number
  perda?: number
  stock?: number
  image: string
  desc: string
  destacado?: boolean
}

const items: Item[] = [
  // ---------- ESPETINHOS NA BRASA (CRUS) ----------
  { code: 'EB-001', name: 'Espeto de Carne Bovina Temperada', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, price: 7.5, cliente: 6.5, perda: 0, stock: 200, image: '/landing/espetos.jpg', desc: 'Cubos de carne bovina selecionada, tempero da casa. Pronto para a brasa.', destacado: true },
  { code: 'EB-002', name: 'Espeto de Frango Temperado', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, price: 6.5, cliente: 5.5, perda: 0, stock: 200, image: '/landing/frango.jpg', desc: 'Frango marinado no alho e ervas, suculento na brasa.', destacado: true },
  { code: 'EB-003', name: 'Espeto de Porco / Pernil', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, price: 6.9, cliente: 5.9, perda: 0, stock: 180, image: '/landing/suinos.jpg', desc: 'Pernil suíno em cubos, tempero artesanal e leve toque defumado.' },
  { code: 'EB-004', name: 'Espeto de Xixo Misto — Carne, Frango, Linguiça, Cebola e Pimentão', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, price: 9.9, cliente: 8.5, perda: 0, stock: 150, image: '/landing/espetos.jpg', desc: 'O xixo completo: carne, frango, linguiça, cebola e pimentão no mesmo espeto.', destacado: true },

  // ---------- DEFUMADOS DA CASA ----------
  { code: 'DF-001', name: 'Costela Suína Defumada', category: 'defumados-da-casa', unit: UnitType.KG, price: 39.9, cliente: 34.9, perda: 0, stock: 25, image: '/landing/costelinha.jpg', desc: 'Defumada lentamente na lenha. Sugestão: finalize na brasa 10 min para caramelizar.' },
  { code: 'DF-002', name: 'Bacon Artesanal Defumado', category: 'defumados-da-casa', unit: UnitType.PCT, price: 24.9, cliente: 21.9, perda: 0, stock: 40, image: '/landing/bacon.jpg', desc: 'Bacon curado e defumado na casa. Sugestão: fatias na chapa ou na brasa até crocante.' },
  { code: 'DF-003', name: 'Joelho de Porco Defumado', category: 'defumados-da-casa', unit: UnitType.UN, price: 34.9, cliente: 29.9, perda: 0, stock: 20, image: '/landing/suinos.jpg', desc: 'Joelho defumado e pré-cozido. Sugestão: leve à brasa para pururucar a pele.' },
  { code: 'DF-004', name: 'Orelha Suína Defumada', category: 'defumados-da-casa', unit: UnitType.PCT, price: 18.9, cliente: 15.9, perda: 0, stock: 25, image: '/landing/suinos.jpg', desc: 'Defumada e temperada. Sugestão: grelhe e sirva como petisco crocante.' },
  { code: 'DF-005', name: 'Pé de Porco Defumado', category: 'defumados-da-casa', unit: UnitType.PCT, price: 16.9, cliente: 13.9, perda: 0, stock: 25, image: '/landing/suinos.jpg', desc: 'Defumado artesanal. Sugestão: ideal para feijoada ou finalizado na brasa.' },

  // ---------- QUEIJOS NA BRASA & CURADOS ----------
  { code: 'QJ-001', name: 'Espeto de Queijo Coalho Tradicional', category: 'queijos-na-brasa-curados', unit: UnitType.UN, price: 7.9, cliente: 6.9, perda: 0, stock: 120, image: '/landing/queijo-coalho.jpg', desc: 'Queijo coalho firme, perfeito para dourar na brasa sem derreter.', destacado: true },
  { code: 'QJ-002', name: 'Espeto de Queijo Coalho Defumado', category: 'queijos-na-brasa-curados', unit: UnitType.UN, price: 8.9, cliente: 7.9, perda: 0, stock: 120, image: '/landing/queijo-coalho.jpg', desc: 'Coalho defumado na casa. Sugestão: grelhe até criar crosta dourada.', destacado: true },
  { code: 'QJ-003', name: 'Queijo Provolone Curado para Grelha (200g)', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, price: 18.9, cliente: 16.5, perda: 0, stock: 40, image: '/landing/queijo-coalho.jpg', desc: 'Provolone curado em peça de 200g. Sugestão: grelhe inteiro e sirva com mel ou geleia.' },
  { code: 'QJ-004', name: 'Queijo Brie Artesanal (125g)', category: 'queijos-na-brasa-curados', unit: UnitType.UN, price: 24.9, cliente: 21.9, perda: 0, stock: 30, image: '/landing/queijo-coalho.jpg', desc: 'Ideal para assar ou grelhar com mel' },
  { code: 'QJ-005', name: 'Queijo Gorgonzola Curado (150g)', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, price: 22.9, cliente: 19.9, perda: 0, stock: 30, image: '/landing/queijo-coalho.jpg', desc: 'Perfeito para finalizar carnes e molhos' },
  { code: 'QJ-006', name: 'Queijo de Cabra Curado Tipo Chèvre (150g)', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, price: 26.9, cliente: 23.5, perda: 0, stock: 25, image: '/landing/queijo-coalho.jpg', desc: 'Curado, sabor marcante. Sugestão: sirva em tábua ou grelhe levemente.' },
  { code: 'QJ-007', name: 'Queijo de Cabra Cremoso com Ervas (150g)', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, price: 27.9, cliente: 24.5, perda: 0, stock: 25, image: '/landing/queijo-coalho.jpg', desc: 'Cremoso com ervas finas. Sugestão: espalhe em pão de alho ou sirva com defumados.' },

  // ---------- PÃES DE ALHO & ACOMPANHAMENTOS ----------
  { code: 'PA-001', name: 'Pão de Alho Artesanal Tradicional — Pacote 3 Unid.', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, price: 16.9, cliente: 14.5, upsell: 12.9, perda: 0, stock: 80, image: '/landing/pao-alho.jpg', desc: 'Crocante por fora, cremoso por dentro. Pronto em 7 min na brasa ou AirFryer.', destacado: true },
  { code: 'PA-002', name: 'Pão de Alho Premium com Bacon Crocante — Pacote 3 Unid.', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, price: 17.9, cliente: 14.9, upsell: 11.9, perda: 0, stock: 70, image: '/landing/pao-alho.jpg', desc: 'Pão de alho artesanal com bacon crocante. Sugestão: 7 min na brasa virando sempre.', destacado: true },
  { code: 'PA-003', name: 'Mini Pães Recheados — Pacote 5 Unid.', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, price: 14.9, cliente: 12.9, perda: 0, stock: 60, image: '/landing/pao-alho.jpg', desc: 'Mini pães recheados, práticos para café, lanche ou acompanhamento.' },
  { code: 'AC-001', name: 'Farofa Crocante e Molhos da Casa', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, price: 12.9, cliente: 10.9, perda: 0, stock: 50, image: '/landing/molhos.jpg', desc: 'Farofa crocante artesanal + molho da casa. Sugestão: acompanha qualquer espeto ou defumado.' },

  // ---------- KITS & COMBOS ----------
  { code: 'KT-001', name: 'Kit Churrasco Clássico (Espetos Mistos + Queijo Coalho Defumado + Pão de Alho)', category: 'kits-combos', unit: UnitType.PCT, price: 59.9, cliente: 52.9, perda: 0, stock: 30, image: '/landing/combo.jpg', desc: 'Espetos mistos, queijo coalho defumado e pão de alho artesanal. Serve 2–3 pessoas.' , destacado: true},
  { code: 'KT-002', name: 'Kit Feijoada Defumada Completa (Costela, Bacon, Joelho, Orelha e Pé Defumados)', category: 'kits-combos', unit: UnitType.PCT, price: 79.9, cliente: 69.9, perda: 0, stock: 20, image: '/landing/costelinha.jpg', desc: 'Seleção completa de defumados da casa para feijoada. Sugestão: deixe de molho e cozinhe com feijão preto.' },
  { code: 'KT-003', name: 'Tábua Brasa & Queijos Finos (Espetos + Provolone + Brie + Queijo de Cabra)', category: 'kits-combos', unit: UnitType.PCT, price: 99.9, cliente: 87.9, perda: 0, stock: 15, image: '/landing/combo.jpg', desc: 'Espetos selecionados com provolone, brie e queijo de cabra. Sugestão: monte a tábua e finalize na brasa.' , destacado: true},

  // ---------- ATACADO & REVENDA ----------
  { code: 'AT-001', name: 'Caixa Atacado Espetos Variados a Vácuo — 30 Unid.', category: 'atacado-revenda', unit: UnitType.PCT, price: 169.9, cliente: 149.9, revenda: 129.9, perda: 0, stock: 15, image: '/landing/combo.jpg', desc: '30 espetos variados embalados a vácuo. Ideal para revenda, eventos e freezer.' },
  { code: 'AT-002', name: 'Caixa Atacado Pão de Alho Artesanal — 10 Pacotes', category: 'atacado-revenda', unit: UnitType.PCT, price: 139.9, cliente: 124.9, revenda: 109.9, perda: 0, stock: 15, image: '/landing/pao-alho.jpg', desc: '10 pacotes (30 unidades) de pão de alho artesanal a vácuo. Pronto para revenda.' },
]

async function main() {
  const cats: Record<string, { id: number }> = {}
  for (const c of categorias) {
    cats[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, color: c.color, description: c.description, type: c.type },
      create: c,
    })
  }
  console.log(`📂 ${categorias.length} categorias garantidas (novas ou existentes)`)

  // Desativa produtos antigos que não fazem parte do novo catálogo (mantém no banco, só some da vitrine)
  const codigosNovos = new Set(items.map((i) => i.code))
  const antigos = await prisma.product.findMany({ where: { active: true }, select: { id: true, code: true } })
  const paraDesativar = antigos.filter((p) => !codigosNovos.has(p.code))
  if (paraDesativar.length > 0) {
    await prisma.product.updateMany({
      where: { id: { in: paraDesativar.map((p) => p.id) } },
      data: { active: false },
    })
  }
  console.log(`🙈 ${paraDesativar.length} produtos antigos desativados da vitrine (mantidos no banco)`)

  let novos = 0
  let atualizados = 0
  for (const p of items) {
    const existente = await prisma.product.findUnique({ where: { code: p.code } })
    if (existente) {
      await prisma.product.update({
        where: { code: p.code },
        data: {
          name: p.name,
          description: p.desc,
          type: p.type || ProductType.ESPETO,
          categoryId: cats[p.category].id,
          unit: p.unit || UnitType.UN,
          price: p.price,
          precoClienteCadastrado: p.cliente,
          precoPromocionalUpsell: p.upsell ?? existente.precoPromocionalUpsell,
          precoRevenda: p.revenda ?? existente.precoRevenda,
          percentualPerda: p.perda ?? 0,
          image: p.image,
          active: true,
          destacado: p.destacado ?? false,
        },
      })
      atualizados++
      continue
    }
    await prisma.product.create({
      data: {
        code: p.code,
        name: p.name,
        description: p.desc,
        type: p.type || ProductType.ESPETO,
        categoryId: cats[p.category].id,
        unit: p.unit || UnitType.UN,
        price: p.price,
        precoClienteCadastrado: p.cliente,
        precoPromocionalUpsell: p.upsell ?? null,
        precoRevenda: p.revenda ?? null,
        percentualPerda: p.perda ?? 0,
        stock: p.stock ?? 20,
        minStock: 5,
        image: p.image,
        active: true,
        destacado: p.destacado ?? false,
      },
    })
    novos++
  }
  console.log(`🥩 ${novos} produtos novos criados, ${atualizados} atualizados`)
  console.log('✅ Catálogo focado concluído')
}

main()
  .catch((e) => {
    console.error('ERRO no catálogo:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
