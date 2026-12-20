# Registro de decisões

Somente decisões explicitamente aprovadas pelo proprietário entram aqui.

## Decisões aprovadas

### NUM-001 — Convenção de numeração de cartas
- **Status:** APROVADO
- **Data:** 18/12/2026
- **Decisão:** O código de colecionador de cada carta segue o formato `EE/CCC`. O primeiro componente (`EE`) identifica a edição e contém dois dígitos; o segundo componente (`CCC`) identifica a posição sequencial da carta dentro daquela edição e contém três dígitos.
- **Exemplo:** `01/003` significa carta 003 da edição 01.
- **Motivo:** Separar claramente a edição da posição individual da carta e evitar inversões na identificação.
- **Alternativas consideradas:** Formatos anteriores que não distinguiam claramente número da edição e número da carta.
- **Impactos/documentos afetados:** `CARTAS/cartas.json`, `CARTAS/modelo_de_carta.md` e `CARTAS/protocolo_de_cartas.md`. Todos os agentes devem usar esta convenção em novas cartas, artes, arquivos e registros.
- **Revisão futura:** Se o projeto adotar edições com mais de 99 ou coleções com mais de 999 cartas por edição, revisar a largura dos campos antes de ultrapassar esses limites.

### COM-001 — Ataque base gratuito obrigatório para criaturas
- **Status:** APROVADO
- **Data:** 20/12/2026
- **Decisão:** Toda carta do tipo Criatura deve possuir pelo menos um ataque base. Cada criatura possui exatamente **um** ataque base sem custo de Fagulhas. Esse ataque pode ser usado sem pagar Fagulhas, respeitando as demais regras de turno e combate.
- **Segundo poder:** A criatura pode ter um segundo poder, que pode ser passivo, ativo ou reativo. Se for uma habilidade ativa que tenha custo, o custo deve estar indicado na carta. O segundo poder não substitui nem elimina o ataque base gratuito.
- **Limite:** A estrutura comporta até dois poderes por criatura: o ataque base obrigatório e, opcionalmente, um segundo poder.
- **Motivo:** Garantir que toda criatura tenha uma ação ofensiva básica disponível e que o custo em Fagulhas diferencie habilidades adicionais, sem impedir o ataque comum.
- **Alternativas consideradas:** Criaturas com dois ataques pagos ou sem ataque próprio; não adotadas como estrutura padrão.
- **Impactos/documentos afetados:** Todas as cartas do tipo Criatura em `CARTAS/cartas.json`, modelo e protocolo de cartas, Bíblia do Jogo, regras de combate e gerador/editor de cartas. Cartas de Tática e Item não são afetadas.
- **Revisão futura:** O dano, nome, texto e efeitos de cada ataque base são definidos individualmente e podem ser rebalanceados; a exigência de exatamente um ataque base gratuito permanece até nova decisão do criador.

## Modelo
### [ID] Título
- **Status:** APROVADO
- **Data:**
- **Decisão:**
- **Motivo:**
- **Alternativas consideradas:**
- **Impactos/documentos afetados:**
- **Revisão futura:**

Propostas e hipóteses ficam no backlog ou em documentos de trabalho até aprovação.
