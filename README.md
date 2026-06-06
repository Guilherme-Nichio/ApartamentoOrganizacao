# 🪺 Ninho

App pra vocês juntarem dinheiro e montar o apartamento **tijolo por tijolo**.
É um "joguinho de juntar grana": um marketplace com os itens da casa (sofá, m² de piso, pregos, lâmpadas…), onde dá pra pagar uma parte ou o valor todo via PIX e ir vendo o cofre encher.

Stack: **React + Vite** · banco no **Supabase** · deploy no **Vercel**.

---

## ✨ O que o app faz

- **Cofre (home):** progresso geral (quanto já foi guardado vs. meta) + grade de itens com barra de progresso individual.
- **Tela do item / PIX:** escolhe quantidade **ou** valor livre → mostra o código PIX fixo (copia e cola) → após pagar, toca no **botão verde "Já fiz o pagamento"** e o valor entra no total.
- **Gestão (admin, com PIN):**
  - **CRUD completo de itens** (criar, editar, excluir; nome, descrição, categoria, unidade, preço, quantidade, imagem).
  - **Configurações:** código PIX, chave, beneficiário, título e meta global, ligar/desligar promoções e chance de cupom.
  - **Cupons:** lista todos os cupons (ativos, usados, expirados), permite criar manualmente e excluir.
  - **Histórico:** todos os lançamentos (crédito no cofre e quanto foi pago), com opção de excluir.
- **Promoções e cupons (o "joguinho"):**
  - **Ofertas do dia:** alguns itens entram em promoção aleatória todo dia, com desconto e contagem regressiva, pra dar aquela vontade de comprar.
  - **Cupons:** depois de cada contribuição há uma chance de ganhar um cupom de desconto pra usar na próxima compra.
  - Como funciona o desconto: o item vale o **preço cheio** (vai pro cofre como crédito), e a promoção/cupom faz seu PIX **render mais** — você paga menos e o cofre considera o valor cheio. O painel mostra separado quanto foi **creditado** e quanto foi **pago via PIX**.
- **Responsivo** pra computador e celular.

---

## 🚀 Passo a passo (do zero ao ar)

### 1. Criar o banco no Supabase
1. Crie uma conta grátis em **https://supabase.com** e um **New project**.
2. No menu lateral, abra **SQL Editor → New query**.
3. Cole **todo** o conteúdo do arquivo [`supabase-schema.sql`](./supabase-schema.sql) e clique em **Run**.
   - Isso cria as tabelas (`items`, `contributions`, `settings`), as políticas de acesso e já insere 30 itens da casa prontos pra usar.
4. Vá em **Project Settings → API** e copie:
   - **Project URL** → vira `VITE_SUPABASE_URL`
   - **anon public key** → vira `VITE_SUPABASE_ANON_KEY`

### 2. Rodar localmente
```bash
npm install
cp .env.example .env       # depois edite o .env com seus dados
npm run dev
```
Abra **http://localhost:5173**.

Seu `.env` deve ficar assim:
```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
VITE_ADMIN_PIN=1234
```

### 3. Configurar o PIX
Entre em **Gestão** (PIN do `.env`) → aba **Configurações** e cole o seu **PIX Copia e Cola** real, a chave e o beneficiário. (Gere o código no app do seu banco em "PIX → Receber / QR Code".)

### 4. Publicar no Vercel
1. Suba o projeto pro GitHub.
2. Em **https://vercel.com** → **Add New → Project** → importe o repositório.
3. Framework: **Vite** (detecção automática). Build: `npm run build`, Output: `dist`.
4. Em **Settings → Environment Variables**, cadastre as 3 variáveis do `.env`
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_PIN`).
5. **Deploy**. Pronto! 🎉

---

## 🔒 Segurança (importante ler)

Por padrão o banco vem com regras **abertas** (qualquer pessoa com o link e a chave anon pode ler e gravar). Isso é simples e suficiente pra um app pessoal entre o casal. Se quiser deixar **público só pra leitura** e proteger as edições, no Supabase você pode:

- Trocar as políticas de `items` e `settings` para permitir **apenas `select`** ao público, e exigir login (Supabase Auth) para `insert/update/delete`.
- Manter o `insert` liberado em `contributions` (pra qualquer um conseguir guardar dinheiro).

O PIN do admin é uma trava **leve** no front-end (esconde a tela de gestão). Para proteção real das operações de escrita, use Supabase Auth + políticas RLS por usuário.

> ⚠️ Nunca coloque a **service_role key** no front-end. Use só a **anon key**.

---

## 🗂️ Estrutura

```
ninho/
├── supabase-schema.sql      # rode isso no Supabase
├── .env.example             # modelo das variáveis
├── vercel.json              # rewrites pra SPA
├── index.html
└── src/
    ├── main.jsx / App.jsx   # rotas e layout
    ├── index.css            # design system completo
    ├── lib/
    │   ├── supabase.js      # client + todas as funções CRUD
    │   └── format.js        # moeda, datas, cálculos
    ├── components/          # ItemCard, ProgressBar, Modal, Toast, Icons
    └── pages/
        ├── Marketplace.jsx  # cofre + grade
        ├── ItemDetail.jsx   # fluxo PIX + botão verde
        └── Admin.jsx        # CRUD + configurações + histórico
```

## 🛠️ Personalizar
- **Cores e fontes:** topo do `src/index.css` (variáveis CSS).
- **Itens iniciais:** edite o final de `supabase-schema.sql` ou faça tudo pela aba Gestão.

Bom ninho! 🧡
