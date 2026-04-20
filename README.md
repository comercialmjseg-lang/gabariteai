# Gabarita Aí

Base profissional inicial para uma plataforma de questões de concurso com foco em:

- banco de questões
- login de alunos
- progresso individual
- assinatura premium

## Stack planejada

- Next.js com App Router
- TypeScript
- Supabase para banco e autenticação
- Stripe ou Mercado Pago para cobrança

## Estrutura criada

- `app/`: páginas principais do produto
- `components/`: blocos reutilizáveis da interface
- `lib/`: tipos, mocks e integrações
- `database/schema.sql`: modelo inicial do banco
- `.env.example`: variáveis necessárias

## Páginas já preparadas

- `/`: landing page do produto
- `/dashboard`: área inicial do aluno
- `/pricing`: planos e monetização
- `/login`: tela base de autenticação
- `/api/checkout`: endpoint inicial para checkout

## Como rodar

Quando o Node.js estiver disponível na máquina:

1. Instale as dependências com `npm install`
2. Copie `.env.example` para `.env.local`
3. Preencha as chaves do Supabase e Stripe
4. Rode `npm run dev`
5. Abra `http://localhost:3000`

## Próximos passos

1. Criar projeto no Supabase
2. Executar `database/schema.sql`
3. Integrar Supabase Auth no login
4. Conectar o checkout real
5. Criar painel administrativo para cadastrar questões

## Observação

O ambiente atual não tinha `npm` funcional, então a estrutura foi preparada manualmente e ainda não consegui executar o projeto localmente daqui.
