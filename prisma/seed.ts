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

  // 3. Categorias (foco: espetinhos crus, defumados, queijos, pães de alho)
  const categorias = [
    { name: 'Espetinhos na Brasa (Crus)', slug: 'espetinhos-na-brasa-crus', type: ProductType.ESPETO, color: '#B91C1C', description: 'Espetinhos crus temperados, prontos para a brasa' },
    { name: 'Defumados da Casa', slug: 'defumados-da-casa', type: ProductType.ESPETO, color: '#7C2D12', description: 'Defumados artesanais da casa' },
    { name: 'Queijos na Brasa & Curados', slug: 'queijos-na-brasa-curados', type: ProductType.ESPETO, color: '#B45309', description: 'Queijos especiais para grelhar e curados' },
    { name: 'Pães de Alho & Acompanhamentos', slug: 'paes-de-alho-acompanhamentos', type: ProductType.ESPETO, color: '#92400E', description: 'Pães de alho artesanais e acompanhamentos' },
    { name: 'Kits & Combos', slug: 'kits-combos', type: ProductType.ESPETO, color: '#991B1B', description: 'Combos prontos para a brasa' },
    { name: 'Atacado & Revenda', slug: 'atacado-revenda', type: ProductType.ESPETO, color: '#374151', description: 'Caixas para revenda e compras em volume' },
  ]
  const categoriasCriadas: Record<string, any> = {}
  for (const c of categorias) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, color: c.color, description: c.description, type: c.type },
      create: c,
    })
    categoriasCriadas[c.slug] = cat
  }
  console.log(`📁 ${categorias.length} categorias criadas`)

  // 4. Produtos do catálogo focado (6 categorias)
  const produtosEspetos = [
    // Espetinhos na Brasa (Crus) — todos /un
    { name: 'Espeto de Carne Bovina Temperada', code: 'EB-001', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, precoVarejo: 7.50, precoCliente: 6.50, perda: 0, stock: 200, image: '/landing/espetos.jpg', desc: 'Cubos de carne bovina selecionada, tempero da casa. Pronto para a brasa.', destacado: true },
    { name: 'Espeto de Frango Temperado', code: 'EB-002', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, precoVarejo: 6.50, precoCliente: 5.50, perda: 0, stock: 200, image: '/landing/frango.jpg', desc: 'Frango marinado no alho e ervas, suculento na brasa.', destacado: true },
    { name: 'Espeto de Porco / Pernil', code: 'EB-003', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, precoVarejo: 6.90, precoCliente: 5.90, perda: 0, stock: 180, image: '/landing/suinos.jpg', desc: 'Pernil suíno em cubos, tempero artesanal e leve toque defumado.' },
    { name: 'Espeto de Xixo Misto — Carne, Frango, Linguiça, Cebola e Pimentão', code: 'EB-004', category: 'espetinhos-na-brasa-crus', unit: UnitType.UN, precoVarejo: 9.90, precoCliente: 8.50, perda: 0, stock: 150, image: '/landing/espetos.jpg', desc: 'O xixo completo: carne, frango, linguiça, cebola e pimentão no mesmo espeto.', destacado: true },

    // Defumados da Casa
    { name: 'Costela Suína Defumada', code: 'DF-001', category: 'defumados-da-casa', unit: UnitType.KG, precoVarejo: 39.90, precoCliente: 34.90, perda: 0, stock: 25, image: '/landing/costelinha.jpg', desc: 'Defumada lentamente na lenha. Sugestão: finalize na brasa 10 min para caramelizar.' },
    { name: 'Bacon Artesanal Defumado', code: 'DF-002', category: 'defumados-da-casa', unit: UnitType.PCT, precoVarejo: 24.90, precoCliente: 21.90, perda: 0, stock: 40, image: '/landing/bacon.jpg', desc: 'Bacon curado e defumado na casa. Sugestão: fatias na chapa ou na brasa até crocante.' },
    { name: 'Joelho de Porco Defumado', code: 'DF-003', category: 'defumados-da-casa', unit: UnitType.UN, precoVarejo: 34.90, precoCliente: 29.90, perda: 0, stock: 20, image: '/landing/suinos.jpg', desc: 'Joelho defumado e pré-cozido. Sugestão: leve à brasa para pururucar a pele.' },
    { name: 'Orelha Suína Defumada', code: 'DF-004', category: 'defumados-da-casa', unit: UnitType.PCT, precoVarejo: 18.90, precoCliente: 15.90, perda: 0, stock: 25, image: '/landing/suinos.jpg', desc: 'Defumada e temperada. Sugestão: grelhe e sirva como petisco crocante.' },
    { name: 'Pé de Porco Defumado', code: 'DF-005', category: 'defumados-da-casa', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 13.90, perda: 0, stock: 25, image: '/landing/suinos.jpg', desc: 'Defumado artesanal. Sugestão: ideal para feijoada ou finalizado na brasa.' },

    // Queijos na Brasa & Curados
    { name: 'Espeto de Queijo Coalho Tradicional', code: 'QJ-001', category: 'queijos-na-brasa-curados', unit: UnitType.UN, precoVarejo: 7.90, precoCliente: 6.90, perda: 0, stock: 120, image: '/landing/queijo-coalho.jpg', desc: 'Queijo coalho firme, perfeito para dourar na brasa sem derreter.', destacado: true },
    { name: 'Espeto de Queijo Coalho Defumado', code: 'QJ-002', category: 'queijos-na-brasa-curados', unit: UnitType.UN, precoVarejo: 8.90, precoCliente: 7.90, perda: 0, stock: 120, image: '/landing/queijo-coalho.jpg', desc: 'Coalho defumado na casa. Sugestão: grelhe até criar crosta dourada.', destacado: true },
    { name: 'Queijo Provolone Curado para Grelha (200g)', code: 'QJ-003', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, precoVarejo: 18.90, precoCliente: 16.50, perda: 0, stock: 40, image: '/landing/queijo-coalho.jpg', desc: 'Provolone curado em peça de 200g. Sugestão: grelhe inteiro e sirva com mel ou geleia.' },
    { name: 'Queijo Brie Artesanal (125g)', code: 'QJ-004', category: 'queijos-na-brasa-curados', unit: UnitType.UN, precoVarejo: 24.90, precoCliente: 21.90, perda: 0, stock: 30, image: '/landing/queijo-coalho.jpg', desc: 'Ideal para assar ou grelhar com mel' },
    { name: 'Queijo Gorgonzola Curado (150g)', code: 'QJ-005', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, precoVarejo: 22.90, precoCliente: 19.90, perda: 0, stock: 30, image: '/landing/queijo-coalho.jpg', desc: 'Perfeito para finalizar carnes e molhos' },
    { name: 'Queijo de Cabra Curado Tipo Chèvre (150g)', code: 'QJ-006', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, precoVarejo: 26.90, precoCliente: 23.50, perda: 0, stock: 25, image: '/landing/queijo-coalho.jpg', desc: 'Curado, sabor marcante. Sugestão: sirva em tábua ou grelhe levemente.' },
    { name: 'Queijo de Cabra Cremoso com Ervas (150g)', code: 'QJ-007', category: 'queijos-na-brasa-curados', unit: UnitType.PCT, precoVarejo: 27.90, precoCliente: 24.50, perda: 0, stock: 25, image: '/landing/queijo-coalho.jpg', desc: 'Cremoso com ervas finas. Sugestão: espalhe em pão de alho ou sirva com defumados.' },

    // Pães de Alho & Acompanhamentos
    { name: 'Pão de Alho Artesanal Tradicional — Pacote 3 Unid.', code: 'PA-001', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, precoVarejo: 16.90, precoCliente: 14.50, precoUpsell: 12.90, perda: 0, stock: 80, image: '/landing/pao-alho.jpg', desc: 'Crocante por fora, cremoso por dentro. Pronto em 7 min na brasa ou AirFryer.', destacado: true },
    { name: 'Pão de Alho Premium com Bacon Crocante — Pacote 3 Unid.', code: 'PA-002', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, precoVarejo: 17.90, precoCliente: 14.90, precoUpsell: 11.90, perda: 0, stock: 70, image: '/landing/pao-alho.jpg', desc: 'Pão de alho artesanal com bacon crocante. Sugestão: 7 min na brasa virando sempre.', destacado: true },
    { name: 'Mini Pães Recheados — Pacote 5 Unid.', code: 'PA-003', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, precoVarejo: 14.90, precoCliente: 12.90, perda: 0, stock: 60, image: '/landing/pao-alho.jpg', desc: 'Mini pães recheados, práticos para café, lanche ou acompanhamento.' },
    { name: 'Farofa Crocante e Molhos da Casa', code: 'AC-001', category: 'paes-de-alho-acompanhamentos', unit: UnitType.PCT, precoVarejo: 12.90, precoCliente: 10.90, perda: 0, stock: 50, image: '/landing/molhos.jpg', desc: 'Farofa crocante artesanal + molho da casa. Sugestão: acompanha qualquer espeto ou defumado.' },

    // Kits & Combos
    { name: 'Kit Churrasco Clássico (Espetos Mistos + Queijo Coalho Defumado + Pão de Alho)', code: 'KT-001', category: 'kits-combos', unit: UnitType.PCT, precoVarejo: 59.90, precoCliente: 52.90, perda: 0, stock: 30, image: '/landing/combo.jpg', desc: 'Espetos mistos, queijo coalho defumado e pão de alho artesanal. Serve 2–3 pessoas.', destacado: true },
    { name: 'Kit Feijoada Defumada Completa (Costela, Bacon, Joelho, Orelha e Pé Defumados)', code: 'KT-002', category: 'kits-combos', unit: UnitType.PCT, precoVarejo: 79.90, precoCliente: 69.90, perda: 0, stock: 20, image: '/landing/costelinha.jpg', desc: 'Seleção completa de defumados da casa para feijoada. Sugestão: deixe de molho e cozinhe com feijão preto.' },
    { name: 'Tábua Brasa & Queijos Finos (Espetos + Provolone + Brie + Queijo de Cabra)', code: 'KT-003', category: 'kits-combos', unit: UnitType.PCT, precoVarejo: 99.90, precoCliente: 87.90, perda: 0, stock: 15, image: '/landing/combo.jpg', desc: 'Espetos selecionados com provolone, brie e queijo de cabra. Sugestão: monte a tábua e finalize na brasa.', destacado: true },

    // Atacado & Revenda
    { name: 'Caixa Atacado Espetos Variados a Vácuo — 30 Unid.', code: 'AT-001', category: 'atacado-revenda', unit: UnitType.PCT, precoVarejo: 169.90, precoCliente: 149.90, precoRevenda: 129.90, perda: 0, stock: 15, image: '/landing/combo.jpg', desc: '30 espetos variados embalados a vácuo. Ideal para revenda, eventos e freezer.' },
    { name: 'Caixa Atacado Pão de Alho Artesanal — 10 Pacotes', code: 'AT-002', category: 'atacado-revenda', unit: UnitType.PCT, precoVarejo: 139.90, precoCliente: 124.90, precoRevenda: 109.90, perda: 0, stock: 15, image: '/landing/pao-alho.jpg', desc: '10 pacotes (30 unidades) de pão de alho artesanal a vácuo. Pronto para revenda.' },
  ]

  for (const p of produtosEspetos) {
    await prisma.product.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        description: p.desc || null,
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
        image: p.image || null,
      },
      create: {
        name: p.name,
        description: p.desc || null,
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
        image: p.image || null,
      },
    })
  }
  console.log(`🍢 ${produtosEspetos.length} produtos do catálogo focado criados/atualizados`)

  // Desativa produtos antigos que não fazem parte do novo catálogo (mantém no banco para histórico/admin)
  const codigosNovos = new Set(produtosEspetos.map((p) => p.code))
  const antigos = await prisma.product.findMany({ where: { active: true }, select: { id: true, code: true } })
  const paraDesativar = antigos.filter((p) => !codigosNovos.has(p.code))
  if (paraDesativar.length > 0) {
    await prisma.product.updateMany({ where: { id: { in: paraDesativar.map((p) => p.id) } }, data: { active: false } })
  }
  console.log(`🙈 ${paraDesativar.length} produtos antigos desativados da vitrine (mantidos no banco)`)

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

  // Vincular insumo Alcatra ao produto de estoque (se existir no catálogo)
  const prodAlcatra = await prisma.product.findUnique({ where: { code: 'AC-002' } })
  if (prodAlcatra && insumosCriados['Alcatra / Contra-Filé Bovino Limpo']) {
    await prisma.insumo.update({
      where: { id: insumosCriados['Alcatra / Contra-Filé Bovino Limpo'].id },
      data: { produtoEstoqueId: prodAlcatra.id },
    })
  }

  // 7. Ficha Técnica: Espeto de Carne Bovina (ou legado ES-001)
  const prodEspetoCarne = await prisma.product.findUnique({ where: { code: 'EB-001' } }) || await prisma.product.findUnique({ where: { code: 'ES-001' } })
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