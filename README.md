# Focinho

Sistema de cadastro veterinário e emissão de laudos, feito em React e TypeScript como projeto demonstrativo.

![Tela de entrada do Focinho](capa.jpg)

## O que faz

- Cadastro de tutores, animais e veterinários solicitantes
- Referências por espécie e faixa etária, editáveis na tela
- Laudo que escolhe a referência certa pela espécie e pela idade no dia do exame
- Régua que mostra, enquanto a pessoa digita, se o valor está abaixo, dentro ou acima da faixa
- Laudo em folha A4, para salvar em PDF ou imprimir
- Busca por animal, tutor, veterinário ou número, sem depender de acento

![Preenchimento de um laudo](novo-laudo.jpg)

![Laudo pronto](laudo.jpg)

## Como rodar

```
npm install
npm run dev
npm test
```

## Decisões

- As regras ficam em `src/dominio.ts`, separadas das telas e cobertas por testes.
- Cada laudo guarda uma cópia do cadastro e das referências. Mudar uma referência depois não altera um laudo já emitido.
- Números são lidos no formato brasileiro: `12,5` e `5.500`.

## Limites desta demonstração

Os dados ficam no navegador de quem usa, e a tela de entrada não pede senha. Em um projeto real entram servidor, banco de dados e login.

Pessoas, clínicas e valores de referência são fictícios e não servem para atendimento. Foto de Ian Talmacs no Unsplash.
