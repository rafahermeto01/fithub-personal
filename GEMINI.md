# Regras do Projeto FitHub

## NUNCA FAZER:
- NÃO criar, editar ou mencionar service workers (sw.js)
- NÃO adicionar código de cache ou PWA
- NÃO modificar o index.html
- NÃO alterar AuthContext.tsx
- NÃO alterar App.tsx (rotas existentes)
- NÃO rodar migrations do Supabase automaticamente

## SEMPRE FAZER:
- Testar se o código compila antes de commitar (npm run build)
- Criar arquivos SQL separados para mudanças de banco (eu rodo manualmente)
- Manter o design system: fundo #0F0F0F, cards #1A1A1A, accent #AAFF00
- Fazer commits pequenos e descritivos
