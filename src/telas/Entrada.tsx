const FOTO = 'https://images.unsplash.com/photo-1666444565988-b3fd572fcc4e?auto=format&fit=crop&q=80';

export function Entrada({ entrar }: { entrar: () => void }) {
  return <main className="entrada">
    <img src={`${FOTO}&w=1600`} srcSet={`${FOTO}&w=1000 1000w, ${FOTO}&w=1600 1600w, ${FOTO}&w=2400 2400w`} sizes="100vw" alt="Labrador chocolate de olhos claros olhando para a câmera" />
    <div className="entrada-texto">
      <h1 aria-label="Focinho">{[...'Focinho'].map((l, i) => <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{l}</span>)}</h1>
      <div>
        <p>Laudos veterinários com a referência certa para cada espécie e idade.</p>
        <button className="botao claro" onClick={entrar}>Entrar na demonstração</button>
      </div>
    </div>
    <p className="credito">Projeto demonstrativo. Foto de <a href="https://unsplash.com/photos/a-brown-dog-with-a-black-background-Ni_z8l2ACWI">Ian Talmacs</a> no Unsplash.</p>
  </main>;
}
