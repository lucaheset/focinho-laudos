import test from 'node:test';
import assert from 'node:assert/strict';
import { bancoInicial } from './dados.ts';
import { avaliar, buscar, emitir, faixaEtaria, idadeEmMeses, lerNumero, posicao, proximoNumero } from './dominio.ts';

test('idade só fecha o mês no dia do aniversário', () => {
  assert.equal(idadeEmMeses('2025-03-10', '2026-03-09'), 11);
  assert.equal(idadeEmMeses('2025-03-10', '2026-03-10'), 12);
});

test('faixa etária muda conforme a espécie', () => {
  assert.equal(faixaEtaria('Cão', 11), 'Filhote');
  assert.equal(faixaEtaria('Cão', 84), 'Idoso');
  assert.equal(faixaEtaria('Gato', 84), 'Adulto');
  assert.equal(faixaEtaria('Gato', 120), 'Idoso');
});

test('os limites da referência contam como normais', () => {
  assert.equal(avaliar(5.5, 5.5, 8.5), 'normal');
  assert.equal(avaliar(8.5, 5.5, 8.5), 'normal');
  assert.equal(avaliar(5.4, 5.5, 8.5), 'baixo');
  assert.equal(avaliar(8.6, 5.5, 8.5), 'alto');
});

test('lê números do jeito brasileiro', () => {
  assert.equal(lerNumero('12,5', 1), 12.5);
  assert.equal(lerNumero('12.5', 1), 12.5);
  assert.equal(lerNumero('5.500', 0), 5500);
  assert.equal(lerNumero('1.234,5', 1), 1234.5);
  for (const ruim of ['', 'abc', '-3', '1,2,3']) assert.equal(lerNumero(ruim, 1), null);
});

test('o marcador nunca sai da régua', () => {
  assert.equal(posicao(5.5, 5.5, 8.5), 25);
  assert.equal(posicao(8.5, 5.5, 8.5), 75);
  assert.equal(posicao(9999, 5.5, 8.5), 98);
  assert.equal(posicao(0, 5.5, 8.5), 2);
});

test('o laudo usa a referência da espécie e da idade', () => {
  const b = bancoInicial();
  const doFilhote = emitir(b, { animalId: 'a3', veterinarioId: 'v1', data: '2026-12-28', valores: { hem: 5 }, observacoes: '' }, 'x');
  assert.equal(doFilhote.faixa, 'Filhote');
  assert.deepEqual([doFilhote.resultados[0].min, doFilhote.resultados[0].max], [4, 6]);
  assert.equal(doFilhote.resultados.length, 1);
});

test('mudar cadastro ou referência não altera laudo já emitido', () => {
  const b = bancoInicial(), antigo = b.laudos[0];
  b.parametros[0].limites['Cão|Adulto'] = [1, 2];
  b.animais[0].nome = 'Outro';
  assert.deepEqual([antigo.resultados[0].min, antigo.resultados[0].max], [5.5, 8.5]);
  assert.equal(antigo.animal.nome, 'Cacau');
});

test('a numeração segue por ano', () => {
  const b = bancoInicial();
  assert.equal(proximoNumero(b.laudos, '2026-12-28'), '2026-0005');
  assert.equal(proximoNumero(b.laudos, '2027-01-02'), '2027-0001');
});

test('a busca ignora acento e acha por animal, tutor ou veterinário', () => {
  const { laudos } = bancoInicial();
  assert.deepEqual(buscar(laudos, 'falcao cacau').map((l) => l.animal.nome), ['Cacau']);
  assert.equal(buscar(laudos, 'otavio').length, 2);
  assert.equal(buscar(laudos, '')[0].data, '2026-12-15');
  assert.equal(buscar(laudos, 'inexistente').length, 0);
});
