import { useState, type FormEvent } from 'react';
import { novoId } from '../banco.ts';
import { ESPECIES, FAIXAS, escrever, lerNumero, limitesDe, type Chave, type Especie, type Faixa, type Parametro } from '../dominio.ts';

function Limite({ p, chave, qual, mudar }: { p: Parametro; chave: Chave; qual: 0 | 1; mudar: (p: Parametro) => void }) {
  const atual = p.limites[chave];
  const [texto, setTexto] = useState(escrever(atual[qual], p.casas));
  const n = lerNumero(texto, p.casas), novo: [number, number] = qual ? [atual[0], n ?? NaN] : [n ?? NaN, atual[1]];
  const ok = novo[0] < novo[1];
  return <input aria-label={`${p.nome}, ${qual ? 'máximo' : 'mínimo'}`} aria-invalid={!ok} inputMode="decimal" value={texto}
    onChange={(e) => setTexto(e.target.value)}
    onBlur={() => { if (ok) mudar({ ...p, limites: { ...p.limites, [chave]: novo } }); else setTexto(escrever(atual[qual], p.casas)); }} />;
}

export function Referencias({ parametros, mudar }: { parametros: Parametro[]; mudar: (p: Parametro[]) => void }) {
  const [especie, setEspecie] = useState<Especie>('Cão');
  const [faixa, setFaixa] = useState<Faixa>('Adulto');
  const [erro, setErro] = useState('');
  const chave: Chave = `${especie}|${faixa}`;

  function adicionar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), t = (k: string) => String(f.get(k) ?? '').trim();
    const casas = /,\d/.test(t('min') + ' ' + t('max')) ? 1 : 0, min = lerNumero(t('min'), casas), max = lerNumero(t('max'), casas);
    if (!t('nome') || !t('unidade')) return setErro('Preencha o nome e a unidade.');
    if (min === null || max === null || min >= max) return setErro('O mínimo precisa ser menor que o máximo.');
    const limites = Object.fromEntries(ESPECIES.flatMap((es) => FAIXAS.map((fx) => [`${es}|${fx}`, [min, max]]))) as Parametro['limites'];
    mudar([...parametros, { id: novoId(), grupo: t('grupo'), nome: t('nome'), unidade: t('unidade'), casas, limites }]);
    form.reset(); setErro('');
  }

  return <section>
    <h1>Referências</h1>
    <div className="trocas">
      <div className="troca" role="group" aria-label="Espécie">{ESPECIES.map((x) => <button key={x} aria-pressed={x === especie} onClick={() => setEspecie(x)}>{x}</button>)}</div>
      <div className="troca" role="group" aria-label="Faixa etária">{FAIXAS.map((x) => <button key={x} aria-pressed={x === faixa} onClick={() => setFaixa(x)}>{x}</button>)}</div>
    </div>
    <div className="dupla">
      <table className="refs">
        <thead><tr><th scope="col">Exame</th><th scope="col">Mínimo</th><th scope="col">Máximo</th><th scope="col">Unidade</th></tr></thead>
        <tbody>{parametros.map((p) => <tr key={p.id}><th scope="row">{p.nome}<small>{p.grupo}</small></th>
          {([0, 1] as const).map((q) => <td key={q}><Limite key={chave + limitesDe(p, especie, faixa)[q]} p={p} chave={chave} qual={q} mudar={(novo) => mudar(parametros.map((x) => (x.id === novo.id ? novo : x)))} /></td>)}
          <td>{p.unidade}</td></tr>)}</tbody>
      </table>
      <form className="painel" onSubmit={adicionar} noValidate>
        <h2>Adicionar exame</h2>
        <label>Nome<input name="nome" /></label>
        <label>Grupo<select name="grupo">{[...new Set(parametros.map((p) => p.grupo))].map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Unidade<input name="unidade" /></label>
        <div className="par"><label>Mínimo<input name="min" inputMode="decimal" /></label><label>Máximo<input name="max" inputMode="decimal" /></label></div>
        <p>Entra com o mesmo valor em todas as faixas. Depois é só ajustar cada uma na tabela.</p>
        <button className="botao">Adicionar</button><p className="erro" role="alert">{erro}</p>
      </form>
    </div>
  </section>;
}
