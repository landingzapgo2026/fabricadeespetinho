export const CONVENIENCE_FEE = 1.99;
import type { MenuItem, Sector } from './types';

export const DELIVERY_FEE = 6.9;

export const STORE = {
  name: 'Açougue & Fábrica de Espetos',
  suffix: 'Espetinhos Crus · Defumados · Queijos & Pães de Alho',
  cnpj: '12.345.678/0001-90',
  address: 'Pentecoste - CE',
  city: 'Pentecoste/CE',
  phone: '5585999999900',
  whatsapp: '5585999999900',
};

export const CATEGORIES = [
  'Espetinhos na Brasa (Crus)',
  'Defumados da Casa',
  'Queijos na Brasa & Curados',
  'Pães de Alho & Acompanhamentos',
  'Kits & Combos',
  'Atacado & Revenda',
];

const SIDE_OPTIONS = [
  { id: 'paoalho', name: 'Pão de Alho Artesanal (3 un)', extra: 0 },
  { id: 'queijo', name: 'Espeto de Queijo Coalho Defumado', extra: 0 },
  { id: 'farofa', name: 'Farofa Crocante e Molhos da Casa', extra: 0 },
  { id: 'vinagrete', name: 'Vinagrete da Casa', extra: 0 },
];

export const SIDE_OPTIONS_LIST = SIDE_OPTIONS;

const IMG = {
  espetos: '/landing/espetos.jpg',
  frango: '/landing/frango.jpg',
  suinos: '/landing/suinos.jpg',
  costelinha: '/landing/costelinha.jpg',
  bacon: '/landing/bacon.jpg',
  queijo: '/landing/queijo-coalho.jpg',
  paoalho: '/landing/pao-alho.jpg',
  combo: '/landing/combo.jpg',
  molhos: '/landing/molhos.jpg',
};

// Fallback local (vitrine) — espelha o catálogo focado do seed
export const MENU: MenuItem[] = [
  // ---------- Espetinhos na Brasa (Crus) ----------
  { id: 'EB-001', name: 'Espeto de Carne Bovina Temperada', description: 'Cubos de carne bovina selecionada, tempero da casa. Pronto para a brasa.', price: 7.5, category: 'Espetinhos na Brasa (Crus)', image: IMG.espetos, sector: 'espeteria' },
  { id: 'EB-002', name: 'Espeto de Frango Temperado', description: 'Frango marinado no alho e ervas, suculento na brasa.', price: 6.5, category: 'Espetinhos na Brasa (Crus)', image: IMG.frango, sector: 'espeteria' },
  { id: 'EB-003', name: 'Espeto de Porco / Pernil', description: 'Pernil suíno em cubos, tempero artesanal e leve toque defumado.', price: 6.9, category: 'Espetinhos na Brasa (Crus)', image: IMG.suinos, sector: 'espeteria' },
  { id: 'EB-004', name: 'Espeto de Xixo Misto — Carne, Frango, Linguiça, Cebola e Pimentão', description: 'O xixo completo: carne, frango, linguiça, cebola e pimentão no mesmo espeto.', price: 9.9, category: 'Espetinhos na Brasa (Crus)', image: IMG.espetos, sector: 'espeteria' },

  // ---------- Defumados da Casa ----------
  { id: 'DF-001', name: 'Costela Suína Defumada', description: 'Defumada lentamente na lenha. Sugestão: finalize na brasa 10 min para caramelizar.', price: 39.9, category: 'Defumados da Casa', image: IMG.costelinha, sector: 'acougue' },
  { id: 'DF-002', name: 'Bacon Artesanal Defumado', description: 'Bacon curado e defumado na casa. Sugestão: fatias na chapa ou na brasa até crocante.', price: 24.9, category: 'Defumados da Casa', image: IMG.bacon, sector: 'acougue' },
  { id: 'DF-003', name: 'Joelho de Porco Defumado', description: 'Joelho defumado e pré-cozido. Sugestão: leve à brasa para pururucar a pele.', price: 34.9, category: 'Defumados da Casa', image: IMG.suinos, sector: 'acougue' },
  { id: 'DF-004', name: 'Orelha Suína Defumada', description: 'Defumada e temperada. Sugestão: grelhe e sirva como petisco crocante.', price: 18.9, category: 'Defumados da Casa', image: IMG.suinos, sector: 'acougue' },
  { id: 'DF-005', name: 'Pé de Porco Defumado', description: 'Defumado artesanal. Sugestão: ideal para feijoada ou finalizado na brasa.', price: 16.9, category: 'Defumados da Casa', image: IMG.suinos, sector: 'acougue' },

  // ---------- Queijos na Brasa & Curados ----------
  { id: 'QJ-001', name: 'Espeto de Queijo Coalho Tradicional', description: 'Queijo coalho firme, perfeito para dourar na brasa sem derreter.', price: 7.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'espeteria' },
  { id: 'QJ-002', name: 'Espeto de Queijo Coalho Defumado', description: 'Coalho defumado na casa. Sugestão: grelhe até criar crosta dourada.', price: 8.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'espeteria' },
  { id: 'QJ-003', name: 'Queijo Provolone Curado para Grelha (200g)', description: 'Provolone curado em peça de 200g. Sugestão: grelhe inteiro e sirva com mel ou geleia.', price: 18.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'acougue' },
  { id: 'QJ-004', name: 'Queijo Brie Artesanal (125g)', description: 'Ideal para assar ou grelhar com mel', price: 24.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'acougue' },
  { id: 'QJ-005', name: 'Queijo Gorgonzola Curado (150g)', description: 'Perfeito para finalizar carnes e molhos', price: 22.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'acougue' },
  { id: 'QJ-006', name: 'Queijo de Cabra Curado Tipo Chèvre (150g)', description: 'Curado, sabor marcante. Sugestão: sirva em tábua ou grelhe levemente.', price: 26.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'acougue' },
  { id: 'QJ-007', name: 'Queijo de Cabra Cremoso com Ervas (150g)', description: 'Cremoso com ervas finas. Sugestão: espalhe em pão de alho ou sirva com defumados.', price: 27.9, category: 'Queijos na Brasa & Curados', image: IMG.queijo, sector: 'acougue' },

  // ---------- Pães de Alho & Acompanhamentos ----------
  { id: 'PA-001', name: 'Pão de Alho Artesanal Tradicional — Pacote 3 Unid.', description: 'Crocante por fora, cremoso por dentro. Pronto em 7 min na brasa ou AirFryer.', price: 16.9, category: 'Pães de Alho & Acompanhamentos', image: IMG.paoalho, sector: 'copa' },
  { id: 'PA-002', name: 'Pão de Alho Premium com Bacon Crocante — Pacote 3 Unid.', description: 'Pão de alho artesanal com bacon crocante. Sugestão: 7 min na brasa virando sempre.', price: 17.9, category: 'Pães de Alho & Acompanhamentos', image: IMG.paoalho, sector: 'copa' },
  { id: 'PA-003', name: 'Mini Pães Recheados — Pacote 5 Unid.', description: 'Mini pães recheados, práticos para café, lanche ou acompanhamento.', price: 14.9, category: 'Pães de Alho & Acompanhamentos', image: IMG.paoalho, sector: 'copa' },
  { id: 'AC-001', name: 'Farofa Crocante e Molhos da Casa', description: 'Farofa crocante artesanal + molho da casa. Sugestão: acompanha qualquer espeto ou defumado.', price: 12.9, category: 'Pães de Alho & Acompanhamentos', image: IMG.molhos, sector: 'copa' },

  // ---------- Kits & Combos ----------
  { id: 'KT-001', name: 'Kit Churrasco Clássico (Espetos Mistos + Queijo Coalho Defumado + Pão de Alho)', description: 'Espetos mistos, queijo coalho defumado e pão de alho artesanal. Serve 2–3 pessoas.', price: 59.9, category: 'Kits & Combos', image: IMG.combo, sector: 'espeteria', isCombo: true, sideOptions: SIDE_OPTIONS, defaultSides: ['paoalho', 'queijo'], serves: 3 },
  { id: 'KT-002', name: 'Kit Feijoada Defumada Completa (Costela, Bacon, Joelho, Orelha e Pé Defumados)', description: 'Seleção completa de defumados da casa para feijoada. Sugestão: deixe de molho e cozinhe com feijão preto.', price: 79.9, category: 'Kits & Combos', image: IMG.costelinha, sector: 'acougue', isCombo: true, serves: 6 },
  { id: 'KT-003', name: 'Tábua Brasa & Queijos Finos (Espetos + Provolone + Brie + Queijo de Cabra)', description: 'Espetos selecionados com provolone, brie e queijo de cabra. Sugestão: monte a tábua e finalize na brasa.', price: 99.9, category: 'Kits & Combos', image: IMG.combo, sector: 'espeteria', isCombo: true, serves: 4 },

  // ---------- Atacado & Revenda ----------
  { id: 'AT-001', name: 'Caixa Atacado Espetos Variados a Vácuo — 30 Unid.', description: '30 espetos variados embalados a vácuo. Ideal para revenda, eventos e freezer.', price: 169.9, category: 'Atacado & Revenda', image: IMG.combo, sector: 'acougue' },
  { id: 'AT-002', name: 'Caixa Atacado Pão de Alho Artesanal — 10 Pacotes', description: '10 pacotes (30 unidades) de pão de alho artesanal a vácuo. Pronto para revenda.', price: 139.9, category: 'Atacado & Revenda', image: IMG.paoalho, sector: 'acougue' },
];
