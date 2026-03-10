# Padronização e Reorganização Estrutural do Schema SQL

Este repositório contém a arquitetura completa do banco de dados para o **EnhancedCV**, uma plataforma inteligente de otimização de currículos baseada em IA. O schema foi projetado para ser escalável, seguro e performático, utilizando o ecossistema do Supabase (PostgreSQL + Auth + Storage).

## 📌 Visão Geral
O banco de dados está organizado de forma modular para facilitar a manutenção e o deploy. A estrutura é dividida em quatro camadas lógicas que separam o núcleo de usuários, os dados de carreira, o motor de inteligência artificial e a camada de segurança (RLS).

---

## 📂 Estrutura do Schema SQL

### 🛠️ 01 - Core (Profiles & Auth)
**Arquivo:** `01-Profiles-and-Auth.sql`
* **O que faz:** Gerencia a identidade dos usuários e a sincronização entre o `auth.users` (nativo do Supabase) e a tabela `public.profiles`.
* **Como funciona:** * Utiliza um **Trigger (`on_auth_user_created`)** que cria automaticamente uma entrada na tabela de perfis assim que um usuário se cadastra via e-mail ou Social Login.
    * Mantém metadados essenciais como localização, links sociais e status de *onboarding*.
    * Inclui uma função de automação para o campo `updated_at`.

### 📄 02 - Content (Career Data)
**Arquivo:** `02-CV-and-Career-Data.sql`
* **O que faz:** Centraliza todo o "corpo" do currículo do usuário.
* **Como funciona:** * Armazena o histórico profissional (`experiences`), formação (`education`), habilidades (`skills`), projetos (`projects`) e certificações.
    * Todas as tabelas possuem chaves estrangeiras (`Foreign Keys`) ligadas ao `profiles.id`, garantindo a integridade referencial dos dados.

### 🤖 03 - Analysis (AI Engine & Kanban)
**Arquivo:** `03-Job-Analysis-and-Apps.sql`
* **O que faz:** Gerencia a inteligência de compatibilidade e o fluxo de candidaturas.
* **Como funciona:**
    * **`compatibility_analyses`**: Armazena os resultados processados pela IA (como o Gemini-1.5-Flash), incluindo scores e feedbacks em formato JSONB.
    * **`generated_cvs`**: Guarda as versões customizadas de currículos geradas para vagas específicas.
    * **`applications`**: Um sistema de Kanban que controla o status da candidatura (`applied`, `interview`, `offer`, `rejected`).
    * **Índices (B-Tree)**: Foram criados índices específicos para `user_id` e `job_hash` para garantir que a busca por vagas e análises seja instantânea, mesmo com milhares de registros.

### 🛡️ 04 - Security (RLS & Storage)
**Arquivo:** `04-Storage-and-RLS.sql`
* **O que faz:** Garante a privacidade dos dados e a gestão de arquivos físicos (PDFs e Imagens).
* **Como funciona:**
    * **Row Level Security (RLS)**: Aplica políticas rigorosas onde `auth.uid() == user_id`. Isso garante que o Usuário A nunca consiga ler ou editar os dados do Usuário B através da API.
    * **Storage Buckets**: Configura os buckets `cvs` (privado para documentos) e `avatars` (público para fotos de perfil).
    * **Folder Security**: Utiliza a lógica de pastas no Storage onde o nome da pasta é o UID do usuário, permitindo acesso apenas ao dono do arquivo.

---

## Diagrama de Entidade-Relacionamento (ERD)



O schema utiliza um design de **Estrela (Star Schema)** simplificado, onde a tabela `profiles` atua como o centro de todas as relações, permitindo consultas rápidas e JOINS eficientes para a geração dos documentos.

---

## Como Aplicar
1.  Acesse o **SQL Editor** no seu Dashboard do Supabase.
2.  Crie 4 novas queries seguindo a numeração de 01 a 04.
3.  Cole o conteúdo respectivo de cada arquivo e execute-os na ordem numérica.
4.  Verifique na aba **Database -> Schema Visualizer** se todas as relações foram criadas corretamente.

## Tecnologias Utilizadas
* **PostgreSQL**: Banco de dados relacional.
* **Supabase Auth**: Gerenciamento de sessões e usuários.
* **RLS (Row Level Security)**: Segurança em nível de linha de comando.
* **PL/pgSQL**: Funções e triggers para automação de processos.