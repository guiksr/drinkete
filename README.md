# DBE – Desafio Final: Drinkete

Projeto final da disciplina Desenvolvimento Back-End (IFSul – TSIaD): sistema administrativo de receitas de drinks, com Node.js, Express, EJS, MongoDB e Bootstrap.

- **Alunos:** Bernnardo da Cunha De Mingo Schettert, Cristiano Eduardo Becker, Guilherme Hennemann Kaiser e Sofia Amanda Rambo
- **Polo:** Picada Café
- **Curso:** Tecnólogo em Sistemas para Internet EAD - IFSUL
- **Aplicação no Render:** https://drinkete.onrender.com

## Entidades

- **Receita:** o drink, com categoria, técnica, dificuldade, descritores de sabor, ingredientes (com dosagem) e utensílios
- **Ingrediente:** destilados, licores, frutas, mixers etc.
- **Utensilio:** copos e ferramentas de bar
- **Passo:** etapas do modo de preparo de cada receita

Todas têm cadastro, listagem, visualização, edição e exclusão. Receitas, ingredientes e utensílios também têm filtros na listagem.

## Como executar

A URL do MongoDB vem da variável `MONGODB_URI`. Sem ela, a aplicação usa o MongoDB local (`mongodb://127.0.0.1:27017/drinkete`).

Com MongoDB local no Docker:

```bash
npm install
npm run db:up
npm run dev
```

Com MongoDB Atlas: copie `.env.example` para `.env`, preencha usuário e senha e rode:

```bash
npm run dev:atlas
```

Acesse:

- http://localhost:3000/ → painel com os totais e as últimas receitas
- http://localhost:3000/receita/lst → listagem e filtro das receitas
- http://localhost:3000/ingrediente/lst → listagem e filtro dos ingredientes
- http://localhost:3000/utensilio/lst → listagem e filtro dos utensílios

## Estrutura

```
├── .github/workflows/
│   └── deploy.yml
├── config/
│   └── conexao.js
├── models/
│   ├── Ingrediente.js
│   ├── Passo.js
│   ├── Receita.js
│   └── Utensilio.js
├── routes/
│   ├── ingrediente.js
│   ├── passo.js
│   ├── receita.js
│   └── utensilio.js
├── util/
│   └── helpers.js
├── views/
│   ├── partials/
│   │   ├── cabecalho.ejs
│   │   └── rodape.ejs
│   ├── ingrediente/
│   │   ├── detalhe.ejs
│   │   ├── form.ejs
│   │   └── lst.ejs
│   ├── passo/
│   │   └── form.ejs
│   ├── receita/
│   │   ├── detalhe.ejs
│   │   ├── form.ejs
│   │   └── lst.ejs
│   ├── utensilio/
│   │   ├── detalhe.ejs
│   │   ├── form.ejs
│   │   └── lst.ejs
│   ├── dashboard.ejs
│   └── mensagem.ejs
├── .env.example
├── .env.development
├── docker-compose.yml
├── index.js
└── package.json
```
