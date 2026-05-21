# SOW Generator — Improving

Gerador de Statement of Work (T&M) com IA, frontend-only. Roda 100% no browser, sem servidor.

## Stack
- React 19 + TypeScript + Tailwind 4
- Anthropic API (chamada direta do browser)
- localStorage para salvar propostas
- `docx` para geração de Word no browser

## Configuração da API Key

Ao abrir o app, será solicitada uma Anthropic API Key (`sk-ant-...`).  
A chave fica apenas na `sessionStorage` do browser — nunca é enviada a nenhum servidor além da Anthropic.

Obter uma chave: https://console.anthropic.com/settings/keys

## Desenvolvimento local

```bash
npm install
npm run dev
# Acesse http://localhost:5173
```

## Build para produção

```bash
npm run build
# Saída em ./dist/
```

## Deploy — Azure Static Web Apps

1. Suba este repositório para o GitHub
2. No portal Azure, crie um **Static Web App**
3. Conecte ao repositório GitHub
4. Configure o workflow:
   - **App location:** `/` (raiz)
   - **Output location:** `dist`
   - **Build command:** `npm install && npm run build`
5. O `staticwebapp.config.json` já está configurado para SPA routing

## Funcionalidades

- Wizard de 7 passos (Project Info, Overview, Scope, Assumptions, Timeline, Customer Activities, Investment)
- Preview ao vivo do documento
- Geração completa do SOW por IA (um clique)
- Enriquecimento de texto por IA em cada campo (Brief / Standard / Detailed)
- Exportação em Word (.docx) com formatação Improving
- Biblioteca de propostas salvas localmente
- Auto-save de rascunho
