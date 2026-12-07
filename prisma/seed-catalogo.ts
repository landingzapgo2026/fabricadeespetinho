/**
 * Catálogo ampliado — bovinos, suínos, espetinhos do mercado nacional e acessórios.
 * 100% ADITIVO: usa upsert por `code`/`slug`. Não apaga nem sobrescreve dados existentes
 * (preços e estoque já cadastrados são mantidos no update).
 */
import { PrismaClient, ProductType, UnitType } from '@prisma/client'

const prisma = new PrismaClient()

const categorias = [
  { name: 'Bovinos Nobres', slug: 'bovinos-nobres', type: ProductType.ACOGUE, color: '#7F1D1D', description: 'Cortes nobres para churrasco e grelha' },
  { name: 'Bovinos — Traseiro', slug: 'bovinos-traseiro', type: ProductType.ACOGUE, color: '#991B1B', description: 'Coxão, lagarto, alcatra e derivados' },
  { name: 'Bovinos — Dianteiro', slug: 'bovinos-dianteiro', type: ProductType.ACOGUE, color: '#B91C1C', description: 'Acém, paleta, peito, músculo e moídos' },
  { name: 'Costela, Cupim & Churrasco', slug: 'costela-cupim-churrasco', type: ProductType.ACOGUE, color: '#7C2D12', description: 'Cortes de churrasco e cozimento lento' },
  { name: 'Miúdos Bovinos', slug: 'miudos-bovinos', type: ProductType.ACOGUE, color: '#831843', description: 'Fígado, língua, mocotó, dobradinha e rabada' },
  { name: 'Suínos — Cortes', slug: 'suinos-cortes', type: ProductType.ACOGUE, color: '#C2410C', description: 'Lombo, pernil, copa, costelinha e leitão' },
  { name: 'Suínos — Defumados & Embutidos', slug: 'suinos-defumados', type: ProductType.ACOGUE, color: '#9A3412', description: 'Bacon, pancetta, calabresa, paio e torresmo' },
  { name: 'Miúdos Suínos', slug: 'miudos-suinos', type: ProductType.ACOGUE, color: '#A16207', description: 'Pé, orelha, rabo e joelho suíno' },
  { name: 'Espetinhos do Brasil', slug: 'espetinhos-do-brasil', type: ProductType.ESPETO, color: '#B45309', description: 'Os espetinhos mais pedidos do país' },
  { name: 'Espetinhos de Frango', slug: 'espetinhos-de-frango', type: ProductType.ESPETO, color: '#CA8A04', description: 'Frango temperado na brasa' },
  { name: 'Espetinhos de Porco', slug: 'espetinhos-de-porco', type: ProductType.ESPETO, color: '#92400E', description: 'Lombo, pernil, costelinha e pancetta' },
  { name: 'Carvão, Molhos & Acessórios', slug: 'carvao-molhos-acessorios', type: ProductType.ESPETO, color: '#374151', description: 'Tudo para o churrasco em casa' },
]

type Item = {
  code: string
  name: string
  category: string
  unit?: UnitType
  price: number
  cliente: number
  perda?: number
  stock?: number
  image: string
  desc: string
}

const items: Item[] = [
  // ---------- BOVINOS NOBRES ----------
  { code: 'BO-101', name: 'Filé Mignon', category: 'bovinos-nobres', price: 89.9, cliente: 79.9, perda: 5, image: '/landing/file-mignon.jpg', desc: 'O corte mais macio do boi, ideal para medalhões e grelha.' },
  { code: 'BO-102', name: 'Maminha', category: 'bovinos-nobres', price: 49.9, cliente: 43.9, perda: 10, image: '/landing/bovinos.jpg', desc: 'Macia e suculenta, perfeita para assar inteira na brasa.' },
  { code: 'BO-103', name: 'Fraldinha', category: 'bovinos-nobres', price: 44.9, cliente: 38.9, perda: 12, image: '/landing/fraldinha.jpg', desc: 'Fibrosa e saborosa, a favorita do churrasco de domingo.' },
  { code: 'BO-104', name: 'Picanha Angus (peça)', category: 'bovinos-nobres', price: 99.9, cliente: 89.9, perda: 6, image: '/landing/picanha.jpg', desc: 'Capa de gordura generosa, maciez premium Angus.' },
  { code: 'BO-105', name: 'Bife Ancho', category: 'bovinos-nobres', price: 79.9, cliente: 69.9, perda: 8, image: '/landing/bovinos.jpg', desc: 'Corte alto e suculento, com marmoreio intenso.' },
  { code: 'BO-106', name: 'Bife de Chorizo', category: 'bovinos-nobres', price: 74.9, cliente: 64.9, perda: 8, image: '/landing/bovinos.jpg', desc: 'Contrafilé com capa de gordura, estilo argentino.' },
  { code: 'BO-107', name: 'T-Bone', category: 'bovinos-nobres', price: 69.9, cliente: 59.9, perda: 14, image: '/landing/bovinos.jpg', desc: 'Filé e contrafilé no mesmo corte, com osso.' },
  { code: 'BO-108', name: 'Baby Beef', category: 'bovinos-nobres', price: 59.9, cliente: 52.9, perda: 10, image: '/landing/bovinos.jpg', desc: 'Bife macio e fino de novilho, grelha rápida.' },
  { code: 'BO-109', name: 'Medalhão de Filé Mignon', category: 'bovinos-nobres', price: 94.9, cliente: 84.9, perda: 4, image: '/landing/file-mignon.jpg', desc: 'Já porcionado em medalhões, pronto para servir.' },

  // ---------- BOVINOS TRASEIRO ----------
  { code: 'BO-110', name: 'Coxão Duro', category: 'bovinos-traseiro', price: 38.9, cliente: 33.9, perda: 10, image: '/landing/bovinos.jpg', desc: 'Ideal para panela, ensopados e carne desfiada.' },
  { code: 'BO-111', name: 'Lagarto', category: 'bovinos-traseiro', price: 36.9, cliente: 31.9, perda: 8, image: '/landing/bovinos.jpg', desc: 'Assado inteiro ou fatiado para sanduíche.' },
  { code: 'BO-112', name: 'Alcatra Completa (peça)', category: 'bovinos-traseiro', price: 59.9, cliente: 52.9, perda: 12, image: '/landing/alcatra.jpg', desc: 'Peça inteira para assar ou porcionar em bifes.' },
  { code: 'BO-113', name: 'Rabo de Boi', category: 'bovinos-traseiro', price: 24.9, cliente: 21.9, perda: 25, image: '/landing/costela.jpg', desc: 'Sabor intenso para rabada e cozidos.' },
  { code: 'BO-114', name: 'Ossobuco', category: 'bovinos-traseiro', price: 29.9, cliente: 25.9, perda: 20, image: '/landing/costela.jpg', desc: 'Músculo com osso e tutano, cozimento lento.' },
  { code: 'BO-115', name: 'Músculo em Cubos', category: 'bovinos-traseiro', price: 30.9, cliente: 26.9, perda: 12, image: '/landing/bovinos.jpg', desc: 'Prático para sopas, caldos e panelada.' },

  // ---------- BOVINOS DIANTEIRO ----------
  { code: 'BO-120', name: 'Paleta Bovina', category: 'bovinos-dianteiro', price: 32.9, cliente: 28.9, perda: 18, image: '/landing/bovinos.jpg', desc: 'Versátil para assar, cozinhar ou moer.' },
  { code: 'BO-121', name: 'Peito Bovino', category: 'bovinos-dianteiro', price: 28.9, cliente: 24.9, perda: 20, image: '/landing/bovinos.jpg', desc: 'Ideal para cozidos, caldos e carne louca.' },
  { code: 'BO-122', name: 'Braço Bovino', category: 'bovinos-dianteiro', price: 30.9, cliente: 26.9, perda: 16, image: '/landing/bovinos.jpg', desc: 'Carne econômica para panela e ensopado.' },
  { code: 'BO-123', name: 'Cupim', category: 'bovinos-dianteiro', price: 44.9, cliente: 38.9, perda: 22, image: '/landing/cupim.jpg', desc: 'O rei do churrasco lento: macio e cheio de sabor.' },
  { code: 'BO-124', name: 'Carne em Cubos para Panela', category: 'bovinos-dianteiro', price: 34.9, cliente: 29.9, perda: 8, image: '/landing/bovinos.jpg', desc: 'Já cortada em cubos, pronta para o preparo.' },
  { code: 'BO-125', name: 'Carne Moída de Patinho', category: 'bovinos-dianteiro', price: 29.9, cliente: 25.9, perda: 5, image: '/landing/bovinos.jpg', desc: 'Moída na hora, magra e sem conservantes.' },

  // ---------- COSTELA / CUPIM / CHURRASCO ----------
  { code: 'BO-130', name: 'Costela Rio Grande (gaúcha)', category: 'costela-cupim-churrasco', price: 39.9, cliente: 34.9, perda: 28, image: '/landing/costela.jpg', desc: 'Costela grossa para o churrasco de fogo de chão.' },
  { code: 'BO-131', name: 'Costela Minga', category: 'costela-cupim-churrasco', price: 36.9, cliente: 31.9, perda: 30, image: '/landing/costela.jpg', desc: 'Costela com mais carne, cozimento mais rápido.' },
  { code: 'BO-132', name: 'Costela Janela', category: 'costela-cupim-churrasco', price: 42.9, cliente: 36.9, perda: 26, image: '/landing/costela.jpg', desc: 'Corte especial com osso aparente, suculento.' },
  { code: 'BO-133', name: 'Cupim Inteiro', category: 'costela-cupim-churrasco', price: 46.9, cliente: 39.9, perda: 24, image: '/landing/cupim.jpg', desc: 'Peça inteira para assar lentamente na brasa.' },
  { code: 'BO-134', name: 'Ponta de Agulha', category: 'costela-cupim-churrasco', price: 26.9, cliente: 22.9, perda: 25, image: '/landing/costela.jpg', desc: 'Saborosa e econômica, ótima para churrasco.' },
  { code: 'BO-135', name: 'Bife de Costela', category: 'costela-cupim-churrasco', price: 49.9, cliente: 43.9, perda: 12, image: '/landing/costela.jpg', desc: 'Costela desfiada em bifes grossos para grelha.' },
  { code: 'BO-136', name: 'Fraldinha na Peça (churrasco)', category: 'costela-cupim-churrasco', price: 46.9, cliente: 40.9, perda: 10, image: '/landing/fraldinha.jpg', desc: 'Peça inteira para assar e fatiar na hora.' },

  // ---------- MIÚDOS BOVINOS ----------
  { code: 'MI-201', name: 'Fígado Bovino', category: 'miudos-bovinos', price: 19.9, cliente: 16.9, perda: 5, image: '/landing/bovinos.jpg', desc: 'Fresco, ideal acebolado ou ao molho.' },
  { code: 'MI-202', name: 'Língua Bovina', category: 'miudos-bovinos', price: 34.9, cliente: 29.9, perda: 18, image: '/landing/bovinos.jpg', desc: 'Para cozinhar e servir fatiada com molho.' },
  { code: 'MI-203', name: 'Coração Bovino', category: 'miudos-bovinos', price: 28.9, cliente: 24.9, perda: 8, image: '/landing/bovinos.jpg', desc: 'Macio e saboroso, perfeito na brasa.' },
  { code: 'MI-204', name: 'Mocotó', category: 'miudos-bovinos', price: 16.9, cliente: 13.9, perda: 30, image: '/landing/bovinos.jpg', desc: 'Clássico do caldo de mocotó nordestino.' },
  { code: 'MI-205', name: 'Dobradinha', category: 'miudos-bovinos', price: 18.9, cliente: 15.9, perda: 20, image: '/landing/bovinos.jpg', desc: 'Já limpa, pronta para a feijoada e o cozido.' },
  { code: 'MI-206', name: 'Rabada', category: 'miudos-bovinos', price: 24.9, cliente: 21.9, perda: 25, image: '/landing/costela.jpg', desc: 'Corte suculento para rabada com agrião.' },
  { code: 'MI-207', name: 'Moela Bovina', category: 'miudos-bovinos', price: 17.9, cliente: 14.9, perda: 10, image: '/landing/bovinos.jpg', desc: 'Para refogados e ensopados bem temperados.' },

  // ---------- SUÍNOS CORTES ----------
  { code: 'SU-301', name: 'Copa Lombo Suína', category: 'suinos-cortes', price: 29.9, cliente: 25.9, perda: 10, image: '/landing/lombo.jpg', desc: 'Macia e suculenta, ótima assada ou na brasa.' },
  { code: 'SU-302', name: 'Paleta Suína', category: 'suinos-cortes', price: 23.9, cliente: 20.9, perda: 16, image: '/landing/suinos.jpg', desc: 'Versátil para assar, cozinhar ou desfiar.' },
  { code: 'SU-303', name: 'Filé Suíno', category: 'suinos-cortes', price: 27.9, cliente: 23.9, perda: 6, image: '/landing/lombo.jpg', desc: 'Magro e macio, pronto para medalhões.' },
  { code: 'SU-304', name: 'Bisteca Suína com Osso', category: 'suinos-cortes', price: 27.9, cliente: 23.9, perda: 18, image: '/landing/suinos.jpg', desc: 'Bisteca grossa para grelhar ou fritar.' },
  { code: 'SU-305', name: 'Joelho Suíno', category: 'miudos-suinos', price: 19.9, cliente: 16.9, perda: 22, image: '/landing/pernil.jpg', desc: 'Ideal para assados crocantes e feijoada.' },
  { code: 'SU-306', name: 'Pé Suíno', category: 'miudos-suinos', price: 14.9, cliente: 12.5, perda: 25, image: '/landing/suinos.jpg', desc: 'Limpo e pronto para feijoada e cozidos.' },
  { code: 'SU-307', name: 'Rabo Suíno', category: 'miudos-suinos', price: 16.9, cliente: 13.9, perda: 20, image: '/landing/suinos.jpg', desc: 'Sabor marcante para feijoada completa.' },
  { code: 'SU-308', name: 'Orelha Suína', category: 'miudos-suinos', price: 17.9, cliente: 14.9, perda: 15, image: '/landing/suinos.jpg', desc: 'Para feijoada e petiscos bem temperados.' },
  { code: 'SU-309', name: 'Costela Suína Ripada', category: 'suinos-cortes', price: 21.9, cliente: 18.5, perda: 26, image: '/landing/costelinha.jpg', desc: 'Ripada no ponto, para assar devagar.' },
  { code: 'SU-310', name: 'Leitão Inteiro', category: 'suinos-cortes', price: 34.9, cliente: 29.9, perda: 20, image: '/landing/pernil.jpg', desc: 'Leitão fresco para assar inteiro na brasa.' },
  { code: 'SU-311', name: 'Lombo Canadense', category: 'suinos-cortes', price: 32.9, cliente: 27.9, perda: 8, image: '/landing/lombo.jpg', desc: 'Lombo defumado e suculento, pronto para fatiar.' },

  // ---------- SUÍNOS DEFUMADOS ----------
  { code: 'SU-320', name: 'Bacon em Fatias', category: 'suinos-defumados', price: 36.9, cliente: 31.9, perda: 2, image: '/landing/bacon.jpg', desc: 'Defumado artesanalmente, crocante na medida.' },
  { code: 'SU-321', name: 'Pancetta', category: 'suinos-defumados', price: 38.9, cliente: 33.9, perda: 4, image: '/landing/bacon.jpg', desc: 'Barriga suína curada, sabor intenso.' },
  { code: 'SU-322', name: 'Linguiça Calabresa', category: 'suinos-defumados', price: 24.9, cliente: 21.9, perda: 2, image: '/landing/linguica.jpg', desc: 'Defumada, perfeita para churrasco e feijoada.' },
  { code: 'SU-323', name: 'Linguiça Suína Artesanal', category: 'suinos-defumados', price: 26.9, cliente: 22.9, perda: 2, image: '/landing/linguica.jpg', desc: 'Produzida na casa, tempero fresco.' },
  { code: 'SU-324', name: 'Paio', category: 'suinos-defumados', price: 27.9, cliente: 23.9, perda: 2, image: '/landing/linguica.jpg', desc: 'Defumado, indispensável na feijoada.' },
  { code: 'SU-325', name: 'Torresmo Pronto', category: 'suinos-defumados', price: 39.9, cliente: 33.9, perda: 0, image: '/landing/bacon.jpg', desc: 'Crocante, feito na hora, do jeito mineiro.' },
  { code: 'SU-326', name: 'Costelinha Defumada', category: 'suinos-defumados', price: 29.9, cliente: 25.9, perda: 20, image: '/landing/costelinha.jpg', desc: 'Defumada lentamente, pronta para finalizar.' },
  { code: 'SU-327', name: 'Linguiça de Pernil', category: 'suinos-defumados', price: 25.9, cliente: 21.9, perda: 2, image: '/landing/linguica.jpg', desc: 'Mais carne, menos gordura, sabor suave.' },

  // ---------- ESPETINHOS DO BRASIL ----------
  { code: 'EN-401', name: 'Espeto de Picanha', category: 'espetinhos-do-brasil', price: 11.9, cliente: 9.9, image: '/landing/picanha.jpg', desc: 'Picanha em cubos com sal grosso, na brasa.' },
  { code: 'EN-402', name: 'Espeto de Kafta', category: 'espetinhos-do-brasil', price: 8.5, cliente: 7.5, image: '/landing/kafta.jpg', desc: 'Carne moída temperada com especiarias árabes.' },
  { code: 'EN-403', name: 'Espeto de Costela', category: 'espetinhos-do-brasil', price: 9.9, cliente: 8.5, image: '/landing/costela.jpg', desc: 'Costela desfiada e grelhada no espeto.' },
  { code: 'EN-404', name: 'Espeto de Cupim', category: 'espetinhos-do-brasil', price: 10.5, cliente: 9.0, image: '/landing/cupim.jpg', desc: 'Cupim macio, cozido e finalizado na brasa.' },
  { code: 'EN-405', name: 'Espeto de Porco', category: 'espetinhos-de-porco', price: 7.5, cliente: 6.5, image: '/landing/suinos.jpg', desc: 'Cubos de pernil temperados com alho e ervas.' },
  { code: 'EN-406', name: 'Espeto de Linguiça Apimentada', category: 'espetinhos-do-brasil', price: 7.5, cliente: 6.5, image: '/landing/linguica.jpg', desc: 'Linguiça artesanal com pimenta biquinho.' },
  { code: 'EN-407', name: 'Espeto de Queijo Coalho com Orégano', category: 'espetinhos-do-brasil', price: 8.0, cliente: 7.0, image: '/landing/queijo-coalho.jpg', desc: 'Queijo coalho grelhado com orégano.' },
  { code: 'EN-408', name: 'Espeto de Legumes', category: 'espetinhos-do-brasil', price: 6.5, cliente: 5.5, image: '/landing/espetos.jpg', desc: 'Abobrinha, pimentão, cebola e tomate.' },
  { code: 'EN-409', name: 'Espeto de Camarão', category: 'espetinhos-do-brasil', price: 12.9, cliente: 10.9, image: '/landing/espetos.jpg', desc: 'Camarão temperado com limão e alho.' },
  { code: 'EN-410', name: 'Espeto de Coração com Bacon', category: 'espetinhos-do-brasil', price: 8.5, cliente: 7.5, image: '/landing/bacon.jpg', desc: 'Coração envolto em bacon crocante.' },
  { code: 'EN-411', name: 'Espeto de Medalhão de Filé Mignon', category: 'espetinhos-do-brasil', price: 13.9, cliente: 11.9, image: '/landing/file-mignon.jpg', desc: 'Medalhão macio com tempero da casa.' },
  { code: 'EN-412', name: 'Espeto de Frango com Queijo', category: 'espetinhos-de-frango', price: 8.5, cliente: 7.5, image: '/landing/frango.jpg', desc: 'Frango grelhado coberto com queijo derretido.' },
  { code: 'EN-413', name: 'Espeto de Asa / Tulipa', category: 'espetinhos-de-frango', price: 7.9, cliente: 6.9, image: '/landing/frango.jpg', desc: 'Tulipa temperada, crocante por fora.' },
  { code: 'EN-414', name: 'Espeto de Carne Moída', category: 'espetinhos-do-brasil', price: 7.9, cliente: 6.9, image: '/landing/espetos.jpg', desc: 'Espetinho caseiro de carne moída temperada.' },
  { code: 'EN-415', name: 'Espeto Misto Premium', category: 'espetinhos-do-brasil', price: 10.9, cliente: 9.5, image: '/landing/espetos.jpg', desc: 'Carne, frango e linguiça no mesmo espeto.' },
  { code: 'EN-416', name: 'Espeto de Queijo Coalho com Mel', category: 'espetinhos-do-brasil', price: 8.9, cliente: 7.9, image: '/landing/queijo-coalho.jpg', desc: 'Contraste perfeito entre o salgado e o doce.' },
  { code: 'EN-417', name: 'Espeto de Coração de Frango', category: 'espetinhos-de-frango', price: 6.9, cliente: 5.9, image: '/landing/frango.jpg', desc: 'Coração temperado no alho e limão.' },
  { code: 'EN-418', name: 'Espeto de Frango com Bacon', category: 'espetinhos-de-frango', price: 8.9, cliente: 7.9, image: '/landing/frango.jpg', desc: 'Cubos de frango enrolados em bacon.' },
  { code: 'EN-419', name: 'Espeto de Carneiro com Alecrim', category: 'espetinhos-do-brasil', price: 12.9, cliente: 11.5, image: '/landing/espetos.jpg', desc: 'Carneiro macio com alecrim fresco.' },
  { code: 'EN-420', name: 'Espeto de Picanha com Queijo', category: 'espetinhos-do-brasil', price: 13.5, cliente: 11.9, image: '/landing/picanha.jpg', desc: 'Picanha e queijo coalho no mesmo espeto.' },

  // ---------- ESPETINHOS FRANGO ----------
  { code: 'EF-501', name: 'Espeto de Peito de Frango Temperado', category: 'espetinhos-de-frango', price: 6.9, cliente: 5.9, image: '/landing/frango.jpg', desc: 'Peito marinado no limão, alho e ervas.' },
  { code: 'EF-502', name: 'Espeto de Coxa e Sobrecoxa', category: 'espetinhos-de-frango', price: 6.5, cliente: 5.5, image: '/landing/frango.jpg', desc: 'Corte suculento, ideal para a brasa.' },
  { code: 'EF-503', name: 'Espeto de Frango à Passarinho', category: 'espetinhos-de-frango', price: 7.5, cliente: 6.5, image: '/landing/frango.jpg', desc: 'Pedaços pequenos e crocantes, bem temperados.' },
  { code: 'EF-504', name: 'Espeto de Tulipa Empanada', category: 'espetinhos-de-frango', price: 8.5, cliente: 7.5, image: '/landing/frango.jpg', desc: 'Tulipa empanada, crocante e suculenta.' },
  { code: 'EF-505', name: 'Espeto de Frango com Catupiry', category: 'espetinhos-de-frango', price: 9.5, cliente: 8.5, image: '/landing/frango.jpg', desc: 'Frango grelhado com catupiry cremoso.' },

  // ---------- ESPETINHOS PORCO ----------
  { code: 'EP-601', name: 'Espeto de Lombo', category: 'espetinhos-de-porco', price: 7.5, cliente: 6.5, image: '/landing/lombo.jpg', desc: 'Lombo macio com tempero de alho e ervas.' },
  { code: 'EP-602', name: 'Espeto de Pernil', category: 'espetinhos-de-porco', price: 6.9, cliente: 5.9, image: '/landing/pernil.jpg', desc: 'Pernil suíno em cubos, suculento.' },
  { code: 'EP-603', name: 'Espeto de Costelinha', category: 'espetinhos-de-porco', price: 8.9, cliente: 7.9, image: '/landing/costelinha.jpg', desc: 'Costelinha temperada e grelhada na brasa.' },
  { code: 'EP-604', name: 'Espeto de Pancetta', category: 'espetinhos-de-porco', price: 9.9, cliente: 8.5, image: '/landing/bacon.jpg', desc: 'Pancetta curada, sabor marcante.' },
  { code: 'EP-605', name: 'Espeto de Torresmo', category: 'espetinhos-de-porco', price: 8.5, cliente: 7.5, image: '/landing/bacon.jpg', desc: 'Torresmo crocante no espeto.' },

  // ---------- ACESSÓRIOS ----------
  { code: 'AC-901', name: 'Carvão Vegetal 5 kg', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 24.9, cliente: 21.9, image: '/landing/espetos.jpg', desc: 'Carvão selecionado, queima longa e uniforme.' },
  { code: 'AC-902', name: 'Acendedor / Bucha', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 9.9, cliente: 8.5, image: '/landing/espetos.jpg', desc: 'Acende o carvão com segurança, sem odor.' },
  { code: 'AC-903', name: 'Sal Grosso 1 kg', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 6.9, cliente: 5.9, image: '/landing/molhos.jpg', desc: 'Sal grosso para churrasco, granulometria ideal.' },
  { code: 'AC-904', name: 'Tempero da Casa 250 g', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 12.9, cliente: 10.9, image: '/landing/molhos.jpg', desc: 'Blend de alho, ervas e pimenta da casa.' },
  { code: 'AC-905', name: 'Molho Chimichurri 250 ml', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 14.9, cliente: 12.9, image: '/landing/molhos.jpg', desc: 'Chimichurri artesanal, perfeito para carnes.' },
  { code: 'AC-906', name: 'Molho Barbecue 250 ml', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 14.9, cliente: 12.9, image: '/landing/molhos.jpg', desc: 'Barbecue defumado e levemente adocicado.' },
  { code: 'AC-907', name: 'Farofa Pronta 500 g', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 9.9, cliente: 8.5, image: '/landing/molhos.jpg', desc: 'Farofa crocante com bacon e cebola.' },
  { code: 'AC-908', name: 'Vinagrete 500 g', category: 'carvao-molhos-acessorios', unit: UnitType.PCT, price: 9.9, cliente: 8.5, image: '/landing/molhos.jpg', desc: 'Vinagrete fresco, do jeito nordestino.' },
]

const imagensPorPalavra: Array<[RegExp, string]> = [
  [/picanha/i, '/landing/picanha.jpg'],
  [/costelinha/i, '/landing/costelinha.jpg'],
  [/costela|rabada|ossobuco|ponta de agulha/i, '/landing/costela.jpg'],
  [/cupim/i, '/landing/cupim.jpg'],
  [/fraldinha/i, '/landing/fraldinha.jpg'],
  [/fil[ée] mignon|medalh/i, '/landing/file-mignon.jpg'],
  [/alcatra/i, '/landing/alcatra.jpg'],
  [/lombo|copa/i, '/landing/lombo.jpg'],
  [/pernil|leit[ãa]o|joelho/i, '/landing/pernil.jpg'],
  [/bacon|pancetta|torresmo/i, '/landing/bacon.jpg'],
  [/lingui|paio|calabresa/i, '/landing/linguica.jpg'],
  [/frango|tulipa|asa/i, '/landing/frango.jpg'],
  [/queijo/i, '/landing/queijo-coalho.jpg'],
  [/kafta/i, '/landing/kafta.jpg'],
  [/p[ãa]o de alho/i, '/landing/pao-alho.jpg'],
  [/combo|kit|caixa|fam[íi]lia/i, '/landing/combo.jpg'],
  [/su[íi]no|porco/i, '/landing/suinos.jpg'],
]

async function main() {
  const cats: Record<string, { id: number }> = {}
  for (const c of categorias) {
    cats[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, color: c.color, description: c.description },
      create: c,
    })
  }
  console.log(`📂 ${categorias.length} categorias garantidas (novas ou existentes)`)

  let novos = 0
  let atualizados = 0
  for (const p of items) {
    const existente = await prisma.product.findUnique({ where: { code: p.code } })
    if (existente) {
      await prisma.product.update({
        where: { code: p.code },
        data: {
          description: existente.description || p.desc,
          image: existente.image || p.image,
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
        type: p.category.startsWith('espetinhos') || p.category.startsWith('carvao') ? ProductType.ESPETO : ProductType.ACOGUE,
        categoryId: cats[p.category].id,
        unit: p.unit || UnitType.KG,
        price: p.price,
        precoClienteCadastrado: p.cliente,
        percentualPerda: p.perda || 0,
        stock: p.stock ?? 20,
        minStock: 5,
        image: p.image,
        active: true,
      },
    })
    novos++
  }
  console.log(`🥩 ${novos} produtos novos criados, ${atualizados} já existiam (mantidos)`)

  // Preenche imagem/descrição apenas onde estiver vazio, sem tocar em preços/estoque
  const todos = await prisma.product.findMany({ select: { id: true, name: true, type: true, image: true, description: true } })
  let comImagem = 0
  for (const p of todos) {
    if (p.image) continue
    const match = imagensPorPalavra.find(([re]) => re.test(p.name))
    const image = match?.[1] || (p.type === 'ESPETO' ? '/landing/espetos.jpg' : '/landing/bovinos.jpg')
    await prisma.product.update({ where: { id: p.id }, data: { image } })
    comImagem++
  }
  console.log(`🖼️ ${comImagem} produtos existentes receberam foto`)
  console.log('✅ Catálogo ampliado concluído')
}

main()
  .catch((e) => {
    console.error('ERRO no catálogo:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
