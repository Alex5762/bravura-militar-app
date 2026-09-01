---
name: security-review
description: "Revisão e auditoria contínua de segurança: RLS, Auth, Open Redirect, sanitização de inputs e proteção contra OWASP Top 10"
risk: low
source: "Bravura Militar Security Framework & OWASP API Top 10"
---

# Security Review — Bravura Militar

## 1. Princípios de Segurança
A segurança no **Bravura Militar** não é uma etapa posterior, mas parte integral de cada linha de código implementada.

---

## 2. Checklist Obrigatório de Segurança

### A. Autenticação & Sessão
- [ ] JWTs de autenticação gerenciados exclusivamente via cookies HTTP seguros (`@supabase/ssr`).
- [ ] Nunca expor chaves confidenciais (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`, `RESEND_API_KEY`) no bundle do cliente (`NEXT_PUBLIC_*`).
- [ ] Bloqueio obrigatório de **Open Redirect** no middleware e no login através de validação de rotas internas autorizadas (`getSafeRedirectUrl`).

### B. Banco de Dados & Row Level Security (RLS)
- [ ] RLS habilitado em 100% das tabelas do schema `public`.
- [ ] Políticas restritas utilizando `auth.uid()` para isolamento total de dados entre alunos.
- [ ] Funções `SECURITY DEFINER` protegidas com `SET search_path = public`.

### C. Validação de Entrada & Prevenção de Injeção
- [ ] Todas as entradas do usuário validadas (tipos, tamanhos, formatos esperados).
- [ ] Nunca concatenar strings em queries SQL (utilizar queries parametrizadas ou chamadas estruturadas do cliente Supabase).
- [ ] Higienização de strings para evitar Cross-Site Scripting (XSS).

### D. Rate Limiting e Proteção de Recursos
- [ ] Rate limiting mensal de tokens de IA por plano de assinatura (ESA: 500k, Combo: 1M, Acesso Total: 2M).
- [ ] Proteção de webhooks de pagamento (Stripe) com validação de assinatura criptográfica (`stripe.webhooks.constructEvent`).
