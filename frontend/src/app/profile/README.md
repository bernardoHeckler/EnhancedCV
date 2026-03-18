# `/app/profile`

Rota de edição do **Perfil Básico** do usuário no EnhancedCV.

Permite editar dados pessoais, foto de avatar, tipo de vaga e links profissionais.

---

## Estrutura de arquivos

```
profile/
├── page.tsx                    ← entry point: layout + orquestração
├── types/
│   └── index.ts                ← ProfileForm (objeto único), OtherLink, JOB_TYPES, STATES_BR, getInitials()
├── constants/
│   └── index.ts                ← LINK_FIELDS (config dos campos de links)
├── hooks/
│   └── useProfile.ts           ← estado do form + fetch + save + upload avatar
└── components/
    ├── ProfileSkeleton.tsx      ← placeholder de loading
    ├── AvatarCard.tsx           ← card de avatar com upload
    └── LinksCard.tsx            ← links fixos + outros links CRUD
```

---

## Fluxo de dados

```
useProfile
  ├── GET  /profile/me           → carrega dados do perfil
  ├── PUT  /profile/me           → salva todos os campos
  └── POST /profile/me/avatar    → persiste URL após upload no Supabase Storage

Upload de avatar:
  1. Usuário seleciona arquivo
  2. Preview imediato via URL.createObjectURL()
  3. Upload para Supabase Storage (bucket "avatars")
  4. Cache bust via ?t=timestamp
  5. POST da URL pública para o backend
```

---

## Decisões de arquitetura

- **`ProfileForm` como objeto único**: os ~10 campos do formulário são agrupados num
  único objeto de estado. Facilita load, reset e serialização para a API.

- **`setField(key, value)`**: helper genérico em vez de um setter por campo.
  O TypeScript garante que só chaves válidas de `ProfileForm` são aceitas.

- **`LINK_FIELDS` em `constants/`**: os 4 campos de link têm estrutura idêntica.
  Extrair para constante elimina repetição e facilita adicionar novos links.
