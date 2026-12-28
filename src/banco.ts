import { useEffect, useState } from 'react';
import { bancoInicial } from './dados.ts';
import type { Banco } from './dominio.ts';

const CHAVE = 'focinho-v1';

function ler(): Banco {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) return JSON.parse(salvo) as Banco;
  } catch { /* sem armazenamento: segue com os dados de exemplo */ }
  return bancoInicial();
}

/** Nesta demonstração os dados ficam no navegador de quem está usando. */
export function useBanco() {
  const [banco, setBanco] = useState(ler);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch { /* idem */ } }, [banco]);
  return [banco, setBanco] as const;
}

export const novoId = () => Math.random().toString(36).slice(2, 10);
export const hoje = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
