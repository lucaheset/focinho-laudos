import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { hoje, novoId } from '../banco.ts';
import { ESPECIES, escreverData, type Banco } from '../dominio.ts';

type Aba = 'tutores' | 'animais' | 'veterinarios';
type Campo = { id: string; rotulo: string; tipo?: string; opcoes?: { valor: string; texto: string }[] };
type Item = Record<string, string>;
const igual = (...v: string[]) => v.map((valor) => ({ valor, texto: valor }));

export function Cadastros({ banco, mudar }: { banco: Banco; mudar: Dispatch<SetStateAction<Banco>> }) {
  const [aba, setAba] = useState<Aba>('tutores');
  const [item, setItem] = useState<Item>({});
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const nomeTutor = (id: string) => banco.tutores.find((t) => t.id === id)?.nome ?? '';
  const TIPOS: Record<Aba, { aba: string; um: string; campos: Campo[]; detalhe: (i: Item) => string }> = {
    tutores: { aba: 'Tutores', um: 'tutor', detalhe: (i) => [i.telefone, i.email].filter(Boolean).join(', '), campos: [{ id: 'nome', rotulo: 'Nome' }, { id: 'telefone', rotulo: 'Telefone', tipo: 'tel' }, { id: 'email', rotulo: 'E-mail', tipo: 'email' }] },
    animais: { aba: 'Animais', um: 'animal', detalhe: (i) => `${i.especie}, ${i.raca}, nascimento em ${escreverData(i.nascimento)}, tutor: ${nomeTutor(i.tutorId)}`, campos: [
      { id: 'nome', rotulo: 'Nome' }, { id: 'tutorId', rotulo: 'Tutor', opcoes: banco.tutores.map((t) => ({ valor: t.id, texto: t.nome })) }, { id: 'especie', rotulo: 'Espécie', opcoes: igual(...ESPECIES) },
      { id: 'raca', rotulo: 'Raça' }, { id: 'sexo', rotulo: 'Sexo', opcoes: igual('Fêmea', 'Macho') }, { id: 'nascimento', rotulo: 'Nascimento', tipo: 'date' }] },
    veterinarios: { aba: 'Veterinários', um: 'veterinário', detalhe: (i) => [i.crmv, i.clinica, i.contato].filter(Boolean).join(', '), campos: [{ id: 'nome', rotulo: 'Nome' }, { id: 'crmv', rotulo: 'CRMV' }, { id: 'clinica', rotulo: 'Clínica' }, { id: 'contato', rotulo: 'Contato' }] },
  };
  const tipo = TIPOS[aba], lista = banco[aba] as unknown as Item[];
  const limpar = () => { setItem({}); setErro(''); };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const pronto: Item = { id: item.id ?? novoId() };
    for (const c of tipo.campos) {
      pronto[c.id] = (item[c.id] ?? '').trim();
      if (!pronto[c.id]) return setErro(`Preencha o campo ${c.rotulo}.`);
    }
    if (pronto.nascimento > hoje()) return setErro('O nascimento não pode ser no futuro.');
    mudar((b) => { const l = b[aba] as unknown as Item[]; return { ...b, [aba]: item.id ? l.map((x) => (x.id === item.id ? pronto : x)) : [...l, pronto] }; });
    setAviso(`${pronto.nome} foi salvo.`); limpar();
  }

  return <section>
    <h1>Cadastros</h1>
    <div className="troca">{(Object.keys(TIPOS) as Aba[]).map((k) => <button key={k} aria-pressed={k === aba} onClick={() => { setAba(k); limpar(); setAviso(''); }}>{TIPOS[k].aba}</button>)}</div>
    <div className="dupla">
      <ul className="fichas" key={aba}>{lista.map((i, n) => <li key={i.id} style={{ '--i': Math.min(n, 8) } as React.CSSProperties}>
        <span><strong>{i.nome}</strong>{tipo.detalhe(i)}</span>
        <button className="texto" aria-label={`Editar ${i.nome}`} onClick={() => { setItem(i); setErro(''); setAviso(''); }}>Editar</button>
      </li>)}</ul>
      <form className="painel" onSubmit={enviar} noValidate>
        <h2>{item.id ? 'Editar' : 'Cadastrar'} {tipo.um}</h2>
        {tipo.campos.map((c) => <label key={aba + c.id}>{c.rotulo}{c.opcoes
          ? <select value={item[c.id] ?? ''} onChange={(e) => { setItem({ ...item, [c.id]: e.target.value }); setErro(''); }}><option value="" disabled>Escolha</option>{c.opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</select>
          : <input type={c.tipo ?? 'text'} value={item[c.id] ?? ''} onChange={(e) => { setItem({ ...item, [c.id]: e.target.value }); setErro(''); }} />}</label>)}
        <div className="fim"><button className="botao">Salvar</button>{item.id && <button type="button" className="texto" onClick={limpar}>Cancelar</button>}</div>
        <p className="erro" role="alert">{erro}</p><p role="status">{aviso}</p>
      </form>
    </div>
  </section>;
}
