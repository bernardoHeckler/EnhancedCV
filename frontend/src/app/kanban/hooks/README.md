# `hooks/`

Dois hooks com responsabilidades completamente separadas.

## `useKanban` — domínio da aplicação

Gerencia candidaturas: fetch, CRUD, modais, optimistic updates.
Expõe `handleDrop(cardId, targetStatus)` para o `useDrag` chamar.

## `useDrag` — comportamento de UI

Implementa drag & drop via Pointer Events com ghost element.
Não sabe nada sobre `Application` — só rastreia posição e detecta coluna alvo.
Recebe `onDrop` como callback e chama quando o card é solto.

### Por que Pointer Events e não HTML5 Drag API?

| HTML5 Drag API | Pointer Events |
|----------------|----------------|
| Não funciona em touch | ✅ Funciona em mouse, touch e stylus |
| Ghost nativo (feio) | ✅ Ghost customizável |
| Eventos diferentes por plataforma | ✅ API unificada |

### Por que `useRef` para estado do drag?

Durante o drag, posição muda dezenas de vezes por segundo.
`useState` causaria re-renders constantes.
`useRef` armazena o valor sem re-renderizar — performance fluida.
