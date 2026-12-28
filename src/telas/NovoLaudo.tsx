import { useState, type FormEvent } from 'react';
import { hoje, novoId } from '../banco.ts';
import { avaliar, emitir, faixaEtaria, idadeEmMeses, idadePorExtenso, lerNumero, limitesDe, type Banco, type Laudo } from '../dominio.ts';
import { Regua } from './Regua.tsx';

const ROTULO = { baixo: 'Abaixo', normal: 'Normal', alto: 'Acima' };

export function NovoLaudo({ banco, salvar }: { banco: Banco; salvar: (l: Laudo) => void }) {
  const [animalId, setAnimal] = useState('');
  const [veterinarioId, setVet] = useState(banco.veterinarios[0]?.id ?? '');
  const [data, setData] = useState(hoje);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [observacoes, setObs] = useState('');
  const [erro, setErro] = useState('');

  const animal = banco.animais.find((a) => a.id === animalId);
  const meses = animal && data ? idadeEmMeses(animal.nascimento, data) : 0;
  const faixa = animal && faixaEtaria(animal.especie, meses);
  const grupos = [...new Set(banco.parametros.map((p) => p.grupo))];

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!animal) return setErro('Escolha o paciente.');
    if (!veterinarioId) return setErro('Cadastre um veterinário antes de emitir.');
    if (!data || data < animal.nascimento) return setErro('A data do exame precisa ser depois do nascimento.');
    const valores: Record<string, number> = {};
    for (const p of banco.parametros) {
      const t = textos[p.id]?.trim();
      if (!t) continue;
      const n = lerNumero(t, p.casas);
      if (n === null) return setErro(`Confira o valor de ${p.nome}: use só números.`);
      valores[p.id] = n;
    }
    if (!Object.keys(valores).length) return setErro('Preencha pelo menos um resultado.');
    salvar(emitir(banco, { animalId, veterinarioId, data, valores, observacoes }, novoId()));
  }

  return <form onSubmit={enviar} onChange={() => setErro('')} noValidate>
    <h1>Novo laudo</h1>
    <fieldset className="pacientes"><legend>Paciente</legend><div>
      {banco.animais.map((a) => <label key={a.id}>
        <input type="radio" name="animal" checked={a.id === animalId} onChange={() => setAnimal(a.id)} />
        <span><strong>{a.nome}</strong>{a.especie}, {a.raca}<small>{banco.tutores.find((t) => t.id === a.tutorId)?.nome}</small></span>
      </label>)}
    </div></fieldset>
    <div className="campos">
      <label>Veterinário solicitante<select value={veterinarioId} onChange={(e) => setVet(e.target.value)}>{banco.veterinarios.map((v) => <option key={v.id} value={v.id}>{v.nome}, {v.clinica}</option>)}</select></label>
      <label>Data do exame<input type="date" value={data} onChange={(e) => setData(e.target.value)} /></label>
    </div>
    {animal && faixa ? <>
      <p className="contexto" role="status">Referências para <b>{animal.especie.toLowerCase()} {faixa.toLowerCase()}</b>. {animal.nome} tinha {idadePorExtenso(meses)} no dia do exame.</p>
      {grupos.map((g) => <section key={g + animalId} className="grupo"><h2>{g}</h2>
        {banco.parametros.filter((p) => p.grupo === g).map((p, i) => {
          const [min, max] = limitesDe(p, animal.especie, faixa), valor = lerNumero(textos[p.id] ?? '', p.casas);
          const s = valor === null ? null : avaliar(valor, min, max);
          return <div className="linha" key={p.id} style={{ '--i': i } as React.CSSProperties}>
            <label htmlFor={p.id}>{p.nome}</label>
            <span className="medida"><input id={p.id} inputMode="decimal" autoComplete="off" value={textos[p.id] ?? ''} onChange={(e) => setTextos((t) => ({ ...t, [p.id]: e.target.value }))} />{p.unidade}</span>
            <Regua valor={valor} min={min} max={max} casas={p.casas} />
            <output className={s ?? ''} htmlFor={p.id}>{s ? ROTULO[s] : ''}</output>
          </div>;
        })}
      </section>)}
      <label className="obs">Observações<textarea rows={3} value={observacoes} onChange={(e) => setObs(e.target.value)} /></label>
    </> : <p className="contexto">Escolha o paciente para carregar as referências.</p>}
    <div className="fim"><button className="botao grande">Emitir laudo</button><p className="erro" role="alert">{erro}</p></div>
  </form>;
}
