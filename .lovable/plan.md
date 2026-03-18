

## Diagnóstico: Link de confirmação de email quebrado

### Problema identificado

Nos logs de autenticação, o link de verificação está usando `http://localhost:3000` como base URL. Isso acontece porque a **Site URL** no painel do Supabase ainda está configurada como `http://localhost:3000` (valor padrão).

O Supabase usa a Site URL para construir os links de confirmação de email — o parâmetro `emailRedirectTo` no código apenas define para onde redirecionar APÓS a verificação, mas o link base vem da configuração do projeto.

### Solução

**Não requer mudança de código.** É uma configuração no painel do Supabase:

1. Acessar o painel do Supabase → **Authentication** → **URL Configuration**
2. Alterar a **Site URL** de `http://localhost:3000` para a URL publicada do app: `https://fithub-personal.lovable.app`
3. Em **Redirect URLs**, adicionar também:
   - `https://fithub-personal.lovable.app/**`
   - `https://id-preview--afabbff7-f777-4fa1-abab-3f17c99adfc5.lovable.app/**`

Isso fará com que os links de confirmação apontem para o domínio correto.

### Melhoria opcional no código

Atualizar o `emailRedirectTo` no `AuthContext.tsx` para usar a URL de produção como fallback, garantindo consistência mesmo em ambientes de preview.

