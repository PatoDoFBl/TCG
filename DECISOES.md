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

### CARD-014 — Cervo das Raízes (01/014)
- **Status:** APROVADO
- **Data:** 20/12/2026
- **Decisão:** Aprovar a carta **Cervo das Raízes**, código **01/014**, como Criatura do elemento Terra, raridade Comum, com 11 de vida e ataque 2. Seu ataque base gratuito é **Investida Enraizada**, causa 2 de dano e não consome Fagulhas. A carta não possui poder adicional.
- **Conceito:** Criatura cervídea de floresta ancestral, com galhadas formadas por raízes vivas, musgo e pequenos cristais terrosos; frase de ambientação: “Onde seus cascos tocam a terra, a floresta desperta.”
- **Motivo:** Preencher a posição 014 da primeira edição com uma criatura alinhada à fantasia arcana natural do projeto.
- **Impactos/documentos afetados:** CARTAS/cartas.json. A carta está aprovada em nome, conceito, elemento, raridade, atributos e texto de jogo. A arte final e o tratamento visual ainda não foram definidos; por isso, permanece desabilitada para boosters até configuração posterior.
- **Revisão futura:** Ajustes de balanceamento ou de acabamento visual exigem nova decisão explícita.

### VIS-001 — Limites imutáveis de tratamento artístico por raridade
- **Status:** APROVADO — REGRA IMUTÁVEL
- **Data:** 20/12/2026
- **Decisão:** O teto de tratamento visual permitido é determinado pela raridade da carta: **Comum e Incomum até Foil; Rara até Full Art; Épica até Arte Alternativa (Alt Art); Lendária até Arte Secreta**. Tratamentos inferiores continuam permitidos, respeitando a hierarquia cumulativa.
- **Imutabilidade:** Esta regra deve ser aplicada a todas as cartas atuais e futuras, no gerador, validadores, boosters e produção visual. Nenhuma ferramenta ou agente pode criar exceções ou alterar esses limites por iniciativa própria. A alteração só é permitida mediante ordem direta e explícita do proprietário.
- **Motivo:** Preservar a progressão de tratamentos visuais e a identidade de raridade da coleção.
- **Impactos/documentos afetados:** CARTAS/protocolo_de_cartas.md, CARTAS/modelo_de_carta.md, ferramentas/gerador e validações de catálogo.
- **Revisão futura:** Somente mediante ordem direta e explícita do proprietário.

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
