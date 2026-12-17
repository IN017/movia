# MOVIA — Move-te hoje. Vive melhor amanhã.

Front-end React + TypeScript + Tailwind CSS + React Router + Recharts + Lucide.

## Executar
    npm install
    npm run dev        # desenvolvimento
    npm run build      # produção (tsc + vite)

Conta de demonstração: **demo@movia.ao / movia123** (ou cria uma conta nova: verás os estados "sem dados").

## Estrutura
    src/
      pages/        Landing, Login, Register, Onboarding, Dashboard, Workouts, Nutrition,
                    Progress, Habits (hábitos + descanso), Community, Profile, Notifications, Settings
      components/   ui/ (Button, Input, Card, Modal, Ring, ProgressBar…), charts.tsx, Logo.tsx
      layouts/      AppLayout (sidebar fixa / navegação inferior mobile), AuthLayout
      hooks/        useAuth, useResource (loading/erro/update optimista), useToast
      services/     api.ts — camada de dados (localStorage + latência simulada)
      data/         seed.ts — dados fictícios e tipos
      lib/          utils.ts, calc.ts

## Integração com API
Toda a leitura/escrita passa por `services/api.ts` (`api.get(recurso)` / `api.set(recurso)`).
Substituir o corpo por `fetch('/api/...')` liga a uma API/base de dados sem mexer nas páginas.
Autenticação (`hooks/useAuth.tsx`) guarda a palavra-passe em claro só para demonstração — deve ir para o servidor.

## Imagens
Fotografias vindas do Unsplash (`lib/utils.ts → IMG`). O componente `<Img>` mostra um fallback de marca se uma imagem não carregar.

## Administração

O painel fica em `/admin` e requer uma conta com o papel `admin`. Para promover uma conta existente, configure as variáveis da base de dados no ambiente do backend e execute dentro de `backend`:

```sh
node src/seed/makeAdmin.js utilizador@dominio.com
```

Depois de iniciar sessão novamente, a ligação **Administração** aparece na aplicação. A API administrativa está em `/api/admin`: resumo, utilizadores, planos e exercícios, alimentos, dicas, desafios, moderação da comunidade e mensagens de contacto. Todos estes endpoints exigem autenticação e papel `admin`.
