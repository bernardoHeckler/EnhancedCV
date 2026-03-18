# Components — Componentes Reutilizáveis

Componentes compartilhados entre múltiplas páginas.

---

## `CVPreview.tsx`

Renderiza o Markdown do CV gerado pela IA em HTML estilizado, pronto para exportação em PDF.

```tsx
<CVPreview content={markdownString} id="cv-result-preview" />
```

- Usa `react-markdown` + `remark-gfm` para suporte a tabelas, listas, etc.
- O `id` é usado pelo `exportPdf.ts` para capturar o elemento via `html2canvas`
- Estilos aplicados inline para garantir fidelidade no PDF exportado

---

## `DashboardCharts.tsx`

Gráficos do dashboard usando **Recharts**. Busca os dados de `/analysis/dashboard-charts`.

Gráficos incluídos:
- CVs por plataforma (barra horizontal)
- Funil do kanban (Aplicado → Entrevista → Oferta → Rejeitado)
- Evolução do score de compatibilidade ao longo do tempo (linha)
- Taxas de conversão entre etapas

Tem skeleton próprio enquanto carrega.

---

## `ModelBadge.tsx`

Badge visual que exibe qual modelo de IA foi usado em uma geração.

```tsx
<ModelBadge model="gemini-2.5-flash" usedFallback={false} />
```

Cores:
- Azul → modelo primário (`gemini-2.5-flash`)
- Amarelo → fallback (`gemini-2.5-flash-lite`)

---

## `QuickStart.tsx`

Card de ações rápidas exibido no dashboard para usuários com perfil incompleto. Sugere as próximas ações com links diretos para as seções relevantes do `/pro-profile`.
