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

### CARD-001 — A Colecionadora (01/001)
- **Status:** FICHA CONSOLIDADA EM TESTE
- **Data:** 21/12/2026
- **Decisão:** Consolidar a ficha de A Colecionadora como Criatura do elemento Arcano, raridade Lendária (ainda provisória), com 8 de vida e ataque 2. Seu ataque base é **Estilhaço de Lacre**, gratuito, causando 2 de dano.
- **Poder no espaço da carta:** Para respeitar o limite físico de dois espaços de poder, **Acervo Oculto** (passiva) e **Lacre de Contenção** (reativa) são apresentados como componentes de uma única habilidade mista. O ataque base Estilhaço de Lacre é a ação ofensiva que pode ser usada no turno próprio ou como reação quando uma criatura oponente declarar um ataque.
- **Limite de uso:** O uso de Estilhaço de Lacre como ataque e como reação compartilha o mesmo limite; a modalidade reativa não concede um segundo uso independente.
- **Motivo:** Preservar os dois efeitos recuperados para a carta sem criar um terceiro espaço de poder nem abrir exceção à estrutura geral de COM-001.
- **Impactos/documentos afetados:** CARTAS/cartas.json. A habilidade combinada ocupa um único item em `abilities`; o ataque base permanece em `base_attack` para identificação e processamento. Os valores e efeitos ficam em teste, não constituindo aprovação de balanceamento.
- **Pendências:** Confirmar a descrição visual diretamente na arte do Canva; confirmar raridade, atributos e texto final; revisar regras de timing e limite de uso em playtest.

### CARD-014 — Cervo das Raízes (01/014)
- **Status:** APROVADO
- **Data:** 20/12/2026
- **Decisão:** Aprovar a carta **Cervo das Raízes**, código **01/014**, como Criatura do elemento Terra, raridade Comum, com 11 de vida e ataque 2. Seu ataque base gratuito é **Investida Enraizada**, causa 2 de dano e não consome Fagulhas. A carta não possui poder adicional.
- **Conceito:** Criatura cervídea de floresta ancestral, com galhadas formadas por raízes vivas, musgo e pequenos cristais terrosos; frase de ambientação: “Onde seus cascos tocam a terra, a floresta desperta.”
- **Motivo:** Preencher a posição 014 da primeira edição com uma criatura alinhada à fantasia arcana natural do projeto.
- **Impactos/documentos afetados:** CARTAS/cartas.json. A carta está aprovada em nome, conceito, elemento, raridade, atributos e texto de jogo. A arte final e o tratamento visual ainda não foram definidos; por isso, permanece desabilitada para boosters até configuração posterior.
- **Revisão futura:** Ajustes de balanceamento ou de acabamento visual exigem nova decisão explícita.

### NEU-001 — Itens e Táticas podem ser neutros ou elementais
- **Status:** APROVADO — REVISÃO DE 22/12/2026
- **Decisão:** Cartas dos tipos **Item** e **Tática** podem ser neutras (`element: null`) ou possuir um dos cinco elementos do jogo (Arcano, Terra, Água, Ar ou Fogo), conforme o conceito e o efeito de cada carta. Nenhum desses tipos é obrigado a ser neutro. O elemento deve ser definido individualmente; não deve ser inferido apenas pelo tipo.
- **Exemplo:** **01/011 — Estilhaço Arcano** é uma Tática elemental do elemento Arcano.
- **Motivo:** Permitir itens e táticas com identidade elemental quando isso fizer sentido para seu conceito, sem eliminar opções neutras.
- **Impactos/documentos afetados:** `CARTAS/cartas.json`, `CARTAS/modelo_de_carta.md`, `CARTAS/protocolo_de_cartas.md`, editor/gerador e validações de cartas.
- **Revisão futura:** Novas cartas continuam sendo definidas individualmente pelo criador.

### VIS-001 — Limites imutáveis de tratamento artístico por raridade
- **Status:** APROVADO — REGRA IMUTÁVEL
- **Data:** 20/12/2026
- **Decisão:** O teto de tratamento visual permitido é determinado pela raridade da carta: **Comum e Incomum até Foil; Rara até Full Art; Épica até Arte Alternativa (Alt Art); Lendária até Arte Secreta**. Tratamentos inferiores continuam permitidos, respeitando a hierarquia cumulativa.
- **Imutabilidade:** Esta regra deve ser aplicada a todas as cartas atuais e futuras, no gerador, validadores, boosters e produção visual. Nenhuma ferramenta ou agente pode criar exceções ou alterar esses limites por iniciativa própria. A alteração só é permitida mediante ordem direta e explícita do proprietário.
- **Motivo:** Preservar a progressão de tratamentos visuais e a identidade de raridade da coleção.
- **Impactos/documentos afetados:** CARTAS/protocolo_de_cartas.md, CARTAS/modelo_de_carta.md, ferramentas/gerador e validações de catálogo.
- **Revisão futura:** Somente mediante ordem direta e explícita do proprietário.


### VIS-002 — Referência visual monocromática de raridades e tratamentos especiais
- **Status:** APROVADO COMO REFERÊNCIA VISUAL
- **Data:** 22/12/2026
- **Decisão:** Adotar `CARTAS/padrao_raridades.svg` como referência visual geral para os símbolos de Comum, Incomum, Rara, Épica, Lendária, Alt Art e Secreta. A linguagem visual aprovada é minimalista, geométrica e exclusivamente em preto e branco.
- **Escopo:** Esta decisão aprova a direção visual e os símbolos como referência geral. Não altera os limites de tratamento definidos em VIS-001, não muda raridades de cartas e não determina por si só a implementação dos símbolos no layout final das cartas ou no gerador.
- **Motivo:** Estabelecer uma identidade visual consistente, legível em tamanhos pequenos e independente de cores.
- **Impactos/documentos afetados:** `CARTAS/padrao_raridades.svg` como referência para futuras aplicações visuais.
- **Revisão futura:** Alterações na referência exigem nova aprovação do criador.

### PROMO-001 — Founders Edition e First Edition como cartas promocionais
- **Status:** APROVADO
- **Data:** 20/12/2026
- **Decisão:** As cartas 01/001 (A Colecionadora) e 01/002 são cartas promocionais especiais das respectivas Founders Edition e First Edition. Elas são distribuídas fora dos boosters e não participam da composição nem do sorteio de boosters. A 01/002 será concebida como homenagem a um streamer apreciador de TCG, com conceito e conteúdo da carta ainda a definir pelo criador.
- **Tiragens físicas planejadas:** 01/001 terá um exemplar de cada numeração #0, #1, #2 e #3 (quatro cópias). 01/002 terá dois exemplares #0 e um exemplar de cada #1 a #10 (doze cópias).
- **Identificação:** O código EE/CCC identifica a carta no catálogo; a numeração #0, #1 etc. identifica cada exemplar físico. As numerações podem se repetir entre cartas diferentes e, conforme a tiragem aprovada, dentro da mesma carta.
- **Apresentação:** Os exemplares destinados à entrega serão apresentados em conjunto, em estojo acrílico magnético, como cartas promocionais de coleção/exposição.
- **Motivo:** Criar promos de edição especial, no modelo de distribuição promocional de TCGs, sem misturá-las aos boosters.
- **Impactos/documentos afetados:** Catálogo, gerador de tiragens promocionais e documentação de colecionismo. O registro de tiragem é separado dos dados de gameplay e dos slots de booster.
- **Revisão futura:** O conceito, identidade visual e texto da 01/002 permanecem em aberto até aprovação do criador.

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
