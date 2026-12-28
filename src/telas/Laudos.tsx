import { useMemo, useState } from 'react';
import { avaliar, buscar, escreverData, type Laudo } from '../dominio.ts';

const fora = (l: Laudo) => l.resultados.filter((r) => avaliar(r.valor, r.min, r.max) !== 'normal').length;

export function Laudos({ laudos, abrir }: { laudos: Laudo[]; abrir: (id: string) => void }) {
  const [termo, setTermo] = useState('');
  const lista = useMemo(() => buscar(laudos, termo), [laudos, termo]);
  return <section>
    <h1>Laudos</h1>
    <label className="busca">Buscar por animal, tutor ou veterinário
      <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Cacau" />
    </label>
    <p className="conta" role="status">{lista.length === 1 ? '1 laudo' : `${lista.length} laudos`}</p>
    <ul className="lista">
      {lista.map((l, i) => {
        const n = fora(l);
        return <li key={l.id} style={{ '--i': Math.min(i, 8) } as React.CSSProperties}>
          <button onClick={() => abrir(l.id)}>
            <strong>{l.animal.nome}</strong>
            <span>{l.animal.especie}, {l.faixa.toLowerCase()}<small>{l.tutor.nome}</small></span>
            <span>{escreverData(l.data)}<small>{l.numero}</small></span>
            <em className={n ? 'atencao' : ''}>{n === 0 ? 'Tudo na faixa' : n === 1 ? '1 fora da faixa' : `${n} fora da faixa`}</em>
          </button>
        </li>;
      })}
    </ul>
    {lista.length === 0 && <p className="vazio-lista">Nenhum laudo com “{termo}”.</p>}
  </section>;
}
