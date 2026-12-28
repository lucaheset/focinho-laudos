export const ESPECIES = ['Cão', 'Gato'] as const;
export const FAIXAS = ['Filhote', 'Adulto', 'Idoso'] as const;
export type Especie = (typeof ESPECIES)[number];
export type Faixa = (typeof FAIXAS)[number];
export type Chave = `${Especie}|${Faixa}`;
export type Situacao = 'baixo' | 'normal' | 'alto';

export interface Tutor { id: string; nome: string; telefone: string; email: string }
export interface Animal { id: string; tutorId: string; nome: string; especie: Especie; raca: string; sexo: string; nascimento: string }
export interface Veterinario { id: string; nome: string; crmv: string; clinica: string; contato: string }
export interface Parametro { id: string; grupo: string; nome: string; unidade: string; casas: number; limites: Record<Chave, [number, number]> }
export interface Resultado { nome: string; grupo: string; unidade: string; casas: number; min: number; max: number; valor: number }
export interface Laudo {
  id: string; numero: string; data: string; faixa: Faixa; observacoes: string; resultados: Resultado[];
  animal: Animal; tutor: Tutor; veterinario: Veterinario;
}
export interface Banco { tutores: Tutor[]; animais: Animal[]; veterinarios: Veterinario[]; parametros: Parametro[]; laudos: Laudo[] }

const IDOSO_EM_MESES: Record<Especie, number> = { 'Cão': 84, 'Gato': 120 };

export function idadeEmMeses(nascimento: string, data: string): number {
  const [a1, m1, d1] = nascimento.split('-').map(Number), [a2, m2, d2] = data.split('-').map(Number);
  return Math.max(0, (a2 - a1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0));
}

export function faixaEtaria(especie: Especie, meses: number): Faixa {
  if (meses < 12) return 'Filhote';
  return meses >= IDOSO_EM_MESES[especie] ? 'Idoso' : 'Adulto';
}

export function idadePorExtenso(meses: number): string {
  if (meses < 12) return meses === 1 ? '1 mês' : `${meses} meses`;
  const anos = Math.floor(meses / 12);
  return anos === 1 ? '1 ano' : `${anos} anos`;
}

export const limitesDe = (p: Parametro, especie: Especie, faixa: Faixa) => p.limites[`${especie}|${faixa}`];

export function avaliar(valor: number, min: number, max: number): Situacao {
  return valor < min ? 'baixo' : valor > max ? 'alto' : 'normal';
}

/** Posição do marcador na régua, em %. A faixa normal ocupa de 25% a 75%. */
export function posicao(valor: number, min: number, max: number): number {
  return Math.min(98, Math.max(2, 25 + ((valor - min) / (max - min)) * 50));
}

/** Lê número escrito em português: "12,5" e "5.500". Devolve null se não for número. */
export function lerNumero(texto: string, casas: number): number | null {
  let t = texto.trim();
  if (t.includes(',')) t = t.replaceAll('.', '').replace(',', '.');
  else if (casas === 0) t = t.replaceAll('.', '');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export const escrever = (n: number, casas: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const escreverData = (iso: string) => iso.split('-').reverse().join('/');

export function proximoNumero(laudos: Laudo[], data: string): string {
  const ano = data.slice(0, 4);
  const maior = Math.max(0, ...laudos.filter((l) => l.numero.startsWith(ano)).map((l) => Number(l.numero.slice(5))));
  return `${ano}-${String(maior + 1).padStart(4, '0')}`;
}

export interface Rascunho { animalId: string; veterinarioId: string; data: string; valores: Record<string, number>; observacoes: string }

/** Guarda uma cópia do cadastro e das referências: mudar depois não altera um laudo já emitido. */
export function emitir(banco: Banco, r: Rascunho, id: string): Laudo {
  const animal = banco.animais.find((a) => a.id === r.animalId);
  const tutor = banco.tutores.find((t) => t.id === animal?.tutorId);
  const veterinario = banco.veterinarios.find((v) => v.id === r.veterinarioId);
  if (!animal || !tutor || !veterinario) throw new Error('Cadastro incompleto');
  const faixa = faixaEtaria(animal.especie, idadeEmMeses(animal.nascimento, r.data));
  const resultados = banco.parametros.filter((p) => r.valores[p.id] !== undefined).map((p) => {
    const [min, max] = limitesDe(p, animal.especie, faixa);
    return { nome: p.nome, grupo: p.grupo, unidade: p.unidade, casas: p.casas, min, max, valor: r.valores[p.id] };
  });
  return structuredClone({ id, numero: proximoNumero(banco.laudos, r.data), data: r.data, faixa, observacoes: r.observacoes.trim(), resultados, animal, tutor, veterinario });
}

const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function buscar(laudos: Laudo[], termo: string): Laudo[] {
  const partes = simples(termo).split(/\s+/).filter(Boolean);
  return laudos
    .filter((l) => { const alvo = simples([l.numero, l.animal.nome, l.tutor.nome, l.veterinario.nome].join(' ')); return partes.every((p) => alvo.includes(p)); })
    .sort((a, b) => b.data.localeCompare(a.data) || b.numero.localeCompare(a.numero));
}
