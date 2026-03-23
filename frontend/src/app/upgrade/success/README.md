# `/app/upgrade/success`

Página de confirmação de upgrade para o plano Pro.

Exibida após pagamento confirmado via Pix (AbacatePay).
Redireciona automaticamente para `/dashboard` após 5 segundos.

## Sem subpastas

Página estática com lógica mínima (um `setTimeout`).
Over-engineering criar `hooks/`, `constants/` ou `components/` aqui.

## Se crescer

Se a página precisar verificar o status do pagamento via API
(ex: polling para confirmar Pix), extraia um `useUpgradeSuccess.ts`.
