import { emitir, type Banco, type Chave, type Parametro } from './dominio.ts';

// Valores de exemplo, só para a demonstração. Não usar em atendimento.
const p = (id: string, grupo: string, nome: string, unidade: string, casas: number, ...l: [number, number][]): Parametro => {
  const chaves: Chave[] = ['Cão|Filhote', 'Cão|Adulto', 'Cão|Idoso', 'Gato|Filhote', 'Gato|Adulto', 'Gato|Idoso'];
  return { id, grupo, nome, unidade, casas, limites: Object.fromEntries(chaves.map((c, i) => [c, l[i]])) as Parametro['limites'] };
};

export function bancoInicial(): Banco {
  const banco: Banco = {
    tutores: [
      { id: 't1', nome: 'Marina Falcão', telefone: '(00) 00000-0001', email: 'marina@exemplo.com' },
      { id: 't2', nome: 'Rafael Nogueira', telefone: '(00) 00000-0002', email: 'rafael@exemplo.com' },
      { id: 't3', nome: 'Beatriz Tavares', telefone: '(00) 00000-0003', email: 'beatriz@exemplo.com' },
    ],
    animais: [
      { id: 'a1', tutorId: 't1', nome: 'Cacau', especie: 'Cão', raca: 'Labrador', sexo: 'Macho', nascimento: '2022-03-10' },
      { id: 'a2', tutorId: 't2', nome: 'Mingau', especie: 'Gato', raca: 'Sem raça definida', sexo: 'Macho', nascimento: '2014-07-22' },
      { id: 'a3', tutorId: 't3', nome: 'Pipoca', especie: 'Cão', raca: 'Beagle', sexo: 'Fêmea', nascimento: '2026-06-02' },
      { id: 'a4', tutorId: 't1', nome: 'Amora', especie: 'Gato', raca: 'Siamês', sexo: 'Fêmea', nascimento: '2021-11-15' },
    ],
    veterinarios: [
      { id: 'v1', nome: 'Helena Prado', crmv: 'CRMV 00001', clinica: 'Clínica Quatro Patas', contato: 'helena@exemplo.com' },
      { id: 'v2', nome: 'Otávio Reis', crmv: 'CRMV 00002', clinica: 'Vet do Bairro', contato: 'otavio@exemplo.com' },
    ],
    parametros: [
      p('hem', 'Hemograma', 'Hemácias', 'milhões/µL', 1, [4, 6], [5.5, 8.5], [5.2, 8.2], [4.5, 7.5], [5, 10], [5, 9.5]),
      p('hgb', 'Hemograma', 'Hemoglobina', 'g/dL', 1, [9, 13], [12, 18], [11.5, 17.5], [8, 12.5], [8, 15], [8, 14.5]),
      p('hct', 'Hemograma', 'Hematócrito', '%', 0, [28, 42], [37, 55], [35, 54], [25, 40], [24, 45], [24, 44]),
      p('leu', 'Hemograma', 'Leucócitos', '/µL', 0, [8000, 18000], [6000, 17000], [6000, 16000], [6000, 18000], [5500, 19500], [5500, 18500]),
      p('plt', 'Hemograma', 'Plaquetas', 'mil/µL', 0, [180, 500], [200, 500], [180, 500], [200, 650], [230, 680], [220, 680]),
      p('alt', 'Bioquímica', 'ALT', 'U/L', 0, [10, 80], [20, 100], [20, 110], [10, 75], [10, 85], [10, 95]),
      p('cre', 'Bioquímica', 'Creatinina', 'mg/dL', 1, [0.3, 1], [0.5, 1.5], [0.5, 1.6], [0.4, 1.2], [0.8, 1.8], [0.8, 2]),
      p('ure', 'Bioquímica', 'Ureia', 'mg/dL', 0, [15, 50], [20, 60], [20, 65], [25, 65], [40, 70], [40, 75]),
    ],
    laudos: [],
  };
  const emite = (animalId: string, veterinarioId: string, data: string, v: number[], observacoes: string) => {
    const valores = Object.fromEntries(banco.parametros.map((x, i) => [x.id, v[i]]));
    banco.laudos.push(emitir(banco, { animalId, veterinarioId, data, valores, observacoes }, `l${banco.laudos.length + 1}`));
  };
  emite('a1', 'v1', '2026-10-06', [6.8, 15.2, 46, 9800, 312, 48, 1.1, 38], '');
  emite('a2', 'v2', '2026-11-18', [6.1, 9.8, 30, 12400, 295, 62, 2.9, 98], 'Repetir ureia e creatinina em 15 dias.');
  emite('a3', 'v1', '2026-12-03', [5.1, 11, 35, 21300, 340, 35, 0.6, 30], 'Leucócitos acima da faixa para filhote.');
  emite('a4', 'v2', '2026-12-15', [7.4, 12.1, 37, 10200, 410, 41, 1.3, 55], '');
  return banco;
}
