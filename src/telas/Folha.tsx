import { useState } from 'react';
import { avaliar, escrever, escreverData, idadeEmMeses, idadePorExtenso, type Laudo } from '../dominio.ts';
import { Regua } from './Regua.tsx';

const ROTULO = { baixo: 'Abaixo', normal: 'Normal', alto: 'Acima' };

export function Folha({ laudo: l, voltar }: { laudo: Laudo; voltar: () => void }) {
  const [aviso, setAviso] = useState('');
  const fora = l.resultados.filter((r) => avaliar(r.valor, r.min, r.max) !== 'normal');
  const resumo = `Laudo ${l.numero}, ${l.animal.nome}, ${escreverData(l.data)}. ` +
    (fora.length ? 'Fora da faixa: ' + fora.map((r) => `${r.nome} ${escrever(r.valor, r.casas)} ${r.unidade}`).join('; ') + '.' : 'Todos os resultados estão na faixa de referência.');

  async function copiar() {
    try { await navigator.clipboard.writeText(resumo); setAviso('Resumo copiado.'); } catch { setAviso('Não deu para copiar neste navegador.'); }
  }
  function pdf() {
    const titulo = document.title;
    document.title = `Laudo ${l.numero} ${l.animal.nome}`; // vira o nome do arquivo
    addEventListener('afterprint', () => { document.title = titulo; }, { once: true });
    print();
  }

  return <section className="folha-tela">
    <div className="acoes"><button className="texto" onClick={voltar}>Voltar aos laudos</button><span role="status">{aviso}</span><button className="botao vazado" onClick={copiar}>Copiar resumo</button><button className="botao" onClick={pdf}>Salvar em PDF</button></div>
    <article className="folha">
      <header><p className="marca">Focinho</p><p>Laudo {l.numero}<br />{escreverData(l.data)}</p></header>
      <h1>{l.animal.nome}</h1>
      <dl>
        <div><dt>Paciente</dt><dd>{l.animal.especie}, {l.animal.raca}, {l.animal.sexo.toLowerCase()}, {idadePorExtenso(idadeEmMeses(l.animal.nascimento, l.data))}</dd></div>
        <div><dt>Tutor</dt><dd>{l.tutor.nome}</dd></div>
        <div><dt>Solicitante</dt><dd>{l.veterinario.nome}, {l.veterinario.crmv}<br />{l.veterinario.clinica}</dd></div>
      </dl>
      {[...new Set(l.resultados.map((r) => r.grupo))].map((g) => <table key={g}>
        <caption>{g}</caption>
        <thead><tr><th scope="col">Exame</th><th scope="col">Resultado</th><th scope="col">Referência, {l.animal.especie.toLowerCase()} {l.faixa.toLowerCase()}</th><th scope="col">Situação</th></tr></thead>
        <tbody>{l.resultados.filter((r) => r.grupo === g).map((r) => {
          const s = avaliar(r.valor, r.min, r.max);
          return <tr key={r.nome} className={s}><th scope="row">{r.nome}</th><td><b>{escrever(r.valor, r.casas)}</b> {r.unidade}</td><td><Regua valor={r.valor} min={r.min} max={r.max} casas={r.casas} /></td><td>{ROTULO[s]}</td></tr>;
        })}</tbody>
      </table>)}
      {l.observacoes && <div className="nota"><h2>Observações</h2><p>{l.observacoes}</p></div>}
      <p className="assinatura">Assinatura e carimbo</p>
      <p className="aviso-demo">Documento de demonstração. Dados e referências fictícios.</p>
    </article>
  </section>;
}
