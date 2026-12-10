# INFO MASTER — Academia Digital

Plataforma de ensino à distância com experiência premium, acompanhamento académico e certificação baseada no mérito.

## Stack
- React + TypeScript + Vite
- Tailwind CSS, Framer Motion e Lucide React
- Supabase Auth, PostgreSQL, Storage e Edge Functions

## Executar localmente
1. Instalar Node.js LTS.
2. Executar `npm install`.
3. Copiar `.env.example` para `.env` e preencher as credenciais públicas do projecto Supabase.
4. Executar `npm run dev`.
5. Validar a compilação com `npm run build`.

## Estado actual
- [x] Estrutura inicial React/TypeScript.
- [x] Dashboard responsivo em modo demonstração.
- [x] Catálogo de cursos de demonstração.
- [x] Migração inicial da base de dados e políticas RLS base.
- [x] Entrada administrativa com Supabase Auth e verificação do perfil `admin`.
- [ ] Registo público, recuperação de palavra-passe e gestão completa de perfis.
- [x] Primeira vista Admin Master com indicadores reais e estado transparente das integrações.
- [ ] CRUD completo de cursos, aulas, calendário e curadoria.
- [ ] Motor de progressão, exercícios e avaliações.
- [ ] Integração real M-Pesa/e-Mola via Edge Functions.
- [ ] Certificados verificáveis.
- [ ] Curadoria e aprovação de vídeos externos.

## Planos comerciais previstos
- Semanal: 480 MT / 7 dias.
- Mensal: 1.200 MT / 30 dias.

Os preços são requisitos do produto, não significam que os pagamentos estejam integrados. Nenhuma confirmação de pagamento deve ser simulada. Credenciais de provedores devem ficar apenas em secrets do Supabase Edge Functions.

## Segurança
- Nunca colocar service-role keys, tokens de pagamento ou segredos em variáveis `VITE_*`.
- O cliente não pode confirmar pagamentos nem emitir certificados.
- A validação de progresso e a emissão de certificados devem ser feitas no servidor.
- Rever e completar as políticas RLS antes de colocar dados reais em produção.

## Configuração Supabase
Criar um projecto Supabase e aplicar, por ordem, as migrações `202612100001_initial_schema.sql` e `202612100002_academic_admin_alignment.sql` pelo SQL Editor ou Supabase CLI. Configurar `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no ambiente de execução. Para abrir o Admin Master, a conta autenticada deve ter `profiles.role = 'admin'`; a atribuição dessa função deve ser feita por um operador de confiança no Supabase, nunca pelo próprio browser.

## Estado da implementação
O Admin Master já autentica via Supabase, valida o papel no banco de dados e apresenta contagens reais quando as políticas RLS permitem. As integrações YouTube, M-Pesa, e-Mola e Cron permanecem explicitamente como aguardando configuração. Ainda não existem fluxos de pagamento reais, curadoria automática, publicação agendada ou validação de progressão em produção.