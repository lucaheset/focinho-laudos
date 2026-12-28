import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useBanco } from './banco.ts';
import { bancoInicial } from './dados.ts';
import { Entrada } from './telas/Entrada.tsx';
import { Laudos } from './telas/Laudos.tsx';
import { NovoLaudo } from './telas/NovoLaudo.tsx';
import { Folha } from './telas/Folha.tsx';
import { Cadastros } from './telas/Cadastros.tsx';
import { Referencias } from './telas/Referencias.tsx';

type Tela = { nome: 'entrada' | 'laudos' | 'novo' | 'cadastros' | 'referencias' } | { nome: 'folha'; id: string };

export function App() {
  const [tela, setTela] = useState<Tela>({ nome: 'entrada' });
  const [banco, setBanco] = useBanco();

  function ir(t: Tela) {
    const troca = () => { flushSync(() => setTela(t)); scrollTo(0, 0); };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(troca);
    else troca();
  }

  if (tela.nome === 'entrada') return <Entrada entrar={() => ir({ nome: 'laudos' })} />;
  const laudo = tela.nome === 'folha' ? banco.laudos.find((l) => l.id === tela.id) : undefined;
  const aba = (nome: 'laudos' | 'cadastros' | 'referencias', rotulo: string) =>
    <button className="aba" aria-current={tela.nome === nome ? 'page' : undefined} onClick={() => ir({ nome })}>{rotulo}</button>;

  return <>
    <header className="topo">
      <button className="marca" onClick={() => ir({ nome: 'entrada' })}>Focinho</button>
      <nav>{aba('laudos', 'Laudos')}{aba('cadastros', 'Cadastros')}{aba('referencias', 'Referências')}</nav>
      <button className="botao" onClick={() => ir({ nome: 'novo' })}>Novo laudo</button>
    </header>
    <main>
      {tela.nome === 'laudos' && <Laudos laudos={banco.laudos} abrir={(id) => ir({ nome: 'folha', id })} />}
      {tela.nome === 'novo' && <NovoLaudo banco={banco} salvar={(l) => { setBanco((b) => ({ ...b, laudos: [...b.laudos, l] })); ir({ nome: 'folha', id: l.id }); }} />}
      {laudo && <Folha laudo={laudo} voltar={() => ir({ nome: 'laudos' })} />}
      {tela.nome === 'cadastros' && <Cadastros banco={banco} mudar={setBanco} />}
      {tela.nome === 'referencias' && <Referencias parametros={banco.parametros} mudar={(parametros) => setBanco((b) => ({ ...b, parametros }))} />}
    </main>
    <footer className="rodape">
      <p>Projeto demonstrativo. Pessoas, clínicas e valores de referência são fictícios e não servem para atendimento.</p>
      <button className="texto" onClick={() => { if (confirm('Apagar o que você cadastrou e voltar aos dados de exemplo?')) { setBanco(bancoInicial()); ir({ nome: 'laudos' }); } }}>Voltar aos dados de exemplo</button>
    </footer>
  </>;
}
