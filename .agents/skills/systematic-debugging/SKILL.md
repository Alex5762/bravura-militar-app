---
name: systematic-debugging
description: "Processo rigoroso de investigação de causa-raiz antes de propor qualquer correção em bugs, builds ou testes"
risk: low
source: "Community Standards & Antigravity Debugging Framework"
---

# Systematic Debugging — Bravura Militar

## Visão Geral
Correções aleatórias desperdiçam tempo e criam novos bugs. Correções superficiais apenas mascaram a falha fundamental.

**Princípio Central:** SEMPRE encontre a causa-raiz antes de tentar qualquer correção.

```
NENHUMA CORREÇÃO SEM INVESTIGAÇÃO DA CAUSA-RAIZ PRIMEIRO
```

---

## As 4 Fases do Debugging Sistemático

### Fase 1: Investigação da Causa-Raiz
1. **Ler mensagens de erro na íntegra:**
   - Analisar stack traces completos, códigos de erro, caminhos de arquivo e números de linha.
2. **Reproduzir com consistência:**
   - Identificar passos exatos para disparar a falha.
3. **Verificar alterações recentes:**
   - O que mudou? `git diff`, commits recentes, configurações de ambiente ou dependências.
4. **Rastrear o fluxo de dados:**
   - Identificar de onde vem o valor inválido ou estado incorreto até o ponto de quebra.

### Fase 2: Análise de Padrão
1. **Localizar exemplos funcionais:**
   - Como outras partes do projeto tratam o mesmo cenário?
2. **Comparar referências:**
   - Verificar a documentação ou implementação de referência completa.
3. **Mapear diferenças:**
   - Identificar discrepâncias entre o comportamento esperado e o atual.

### Fase 3: Hipótese e Teste Mínimo
1. **Formular hipótese única e clara:**
   - "Acredito que X seja a causa porque Y".
2. **Testar com a menor alteração possível:**
   - Mudar uma variável por vez para validar se a hipótese se confirma.

### Fase 4: Implementação e Validação
1. **Aplicar a correção na causa-raiz:**
   - Corrigir na origem, nunca no sintoma.
2. **Validar ausência de regressões:**
   - Executar `npm run build` e testes automatizados.
3. **Se 3+ tentativas falharem:**
   - Parar imediatamente e reavaliar a arquitetura com a equipe/usuário.
