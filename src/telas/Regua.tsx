import { avaliar, escrever, posicao } from '../dominio.ts';

/** Mostra onde o valor caiu em relação à faixa normal. */
export function Regua({ valor, min, max, casas }: { valor: number | null; min: number; max: number; casas: number }) {
  const s = valor === null ? 'vazio' : avaliar(valor, min, max);
  return <span className={`regua ${s}`}>
    <span className="trilho" aria-hidden="true">
      <span className="alvo" />
      <span className="marca-valor" style={{ transform: `translateX(${valor === null ? 50 : posicao(valor, min, max)}%)` }}><i /></span>
    </span>
    <span className="limites">{escrever(min, casas)} a {escrever(max, casas)}</span>
  </span>;
}
