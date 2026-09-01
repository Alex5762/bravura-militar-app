---
name: react-nextjs-best-practices
description: "Padrões de engenharia para Next.js 14 App Router, React 18, TypeScript, Tailwind CSS e WCAG AAA"
risk: low
source: "Bravura Militar Architecture & Next.js 14 Official Guidelines"
---

# React & Next.js Best Practices — Bravura Militar

## 1. Arquitetura de Componentes
1. **Server Components por Padrão:**
   - Páginas e componentes de layout devem ser Server Components sempre que possível para maximizar performance, SEO e tempo de carregamento inicial.
2. **Client Components Isolados (`"use client"`):**
   - Utilizar `"use client"` apenas onde há estado reativo (`useState`, `useEffect`), eventos de clique, áudio/vídeo, formulários ou APIs do navegador (`localStorage`, `window`).
   - Manter os Client Components nas folhas da árvore (folhas de componentes) em vez de transformar layouts inteiros em client components.
3. **Fronteiras de Suspense (`<Suspense>`):**
   - Qualquer componente que consuma `useSearchParams()` ou realize streaming de dados deve ser envolvido em um `<Suspense fallback={...}>` para permitir renderização estática e evitar erros de bailout no build.

---

## 2. Acessibilidade & Mobile-First
1. **Contraste e WCAG AAA:**
   - Utilizar contraste rigoroso: fundo Canvas escuro (`#0B0F17`), cards (`#0F172A`/`#111827`), texto principal claro (`#F3F4F6`/`#FFFFFF`), destaques em dourado militar (`#C59B27`/`#DFC15D`).
2. **Áreas de Toque no Mobile:**
   - Botões, abas da barra inferior (`MobileNav`) e inputs devem possuir área mínima de toque de 44px a 48px para uso confortável em smartphones.
3. **Feedback Visual Imediato:**
   - Todo formulário ou ação assíncrona deve exibir estados claros de carregamento (spinner, skeleton) e mensagens de erro descritivas.

---

## 3. Gestão de Estado e UI Otimista
1. **Cache Otimista:**
   - Preferências visuais (ex: concurso-alvo, sidebar recolhida) devem utilizar cache local (`localStorage`) para renderização instantânea sem flickers, acompanhado de sincronização assíncrona com o banco.
2. **Tipagem Estrita com TypeScript:**
   - Sem uso de `any`. Interfaces bem definidas em `src/types/index.ts`.
