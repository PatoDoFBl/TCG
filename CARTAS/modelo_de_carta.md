# Modelo de carta

**Status: modelo inicial; campos sujeitos a revisão.**

- **Código da carta (EE/CCC):**
- **Número da edição (EE):**
- **Número da carta na edição (CCC):**
- **Nome:**
- **Coleção:**
- **Edição:**
- **Tipo/subtipo:**
- **Elemento:** (Criaturas recebem um dos cinco elementos; Item e Tática podem ser neutros (`null`) ou elementais, conforme definido para a carta)
- **Raridade:** (usar obrigatoriamente o símbolo do arquivo `padrao_raridades.svg`)
- **Tratamento artístico:** (tradicional / Full Art / outro aprovado)
- **Variante especial:** (nenhuma / Arte Alternativa / Arte Secreta)
- **Custo:**
- **Ataque base (obrigatório para Criatura):** nome próprio, dano e descrição; custo fixo de 0 Fagulhas. Na face da carta, exibir o nome do ataque acima da descrição.
- **Segundo poder (opcional para Criatura):** passivo, ativo ou reativo; custo conforme indicado na carta.
- **Ataque/poder adicional:**
- **Vida/resistência:**
- **Palavras-chave:**
- **Efeito:**
- **Texto de ambientação:**
- **Descrição visual:**
- **Prompts de arte (opcionais):** `art_prompts.main`, `art_prompts.alternate` e `art_prompts.secret`; rascunhos editáveis para orientar a criação da arte, sem status de aprovação.
- **Imagem final aprovada:**
- **Status:** PROPOSTA / EM TESTE / APROVADO / DESCARTADO
- **Versão e notas de teste:**

## Regras
- Cartas dos tipos **Item** e **Tática** podem ser neutras (`element: null`) ou elementais (Arcano, Terra, Água, Ar ou Fogo), conforme decisão individual do criador.
- O código segue o formato **EE/CCC**: dois dígitos para a edição e três dígitos para a posição sequencial da carta dentro daquela edição.
- **Ordem obrigatória do catálogo JSON:** o array `cards` em `CARTAS/cartas.json` deve permanecer em ordem crescente numérica pelo `collector_number` (primeiro edição EE, depois número sequencial CCC). Ex.: `01/001`, `01/002`, `01/003` ... `02/001`. Nunca ordenar alfabeticamente pelo nome nem pelo ID. Cartas sem código válido ficam depois das numeradas, preservando entre si a ordem original até receberem numeração válida.
- Exemplo: **01/003** = carta **003** da edição **01**.
- Os campos EE e CCC devem ser armazenados separadamente como número da edição e número da carta; o código combinado é a identificação de colecionador.
- Não inverter os componentes: o primeiro número sempre identifica a edição; o segundo sempre identifica a carta dentro dela.
- Consultar e usar fielmente `CARTAS/padrao_raridades.svg` em toda carta. Não redesenhar nem modificar o arquivo.
- O símbolo oficial de raridade deve aparecer na própria face da carta; texto isolado não basta.
- O tratamento artístico máximo é limitado pela raridade: Comum/Incomum até Foil; Rara até Full Art; Épica até Arte Alternativa (Alt Art); Lendária até Arte Secreta. Esses limites são imutáveis e só podem ser alterados por ordem direta e explícita do proprietário.
- Variantes cosméticas mantêm as mesmas características competitivas da carta regular, conforme diretriz aprovada pelo proprietário.
- Só adicionar a imagem ao banco de dados como definitiva após aprovação explícita do proprietário.
- Consultar [protocolo_de_cartas.md](protocolo_de_cartas.md) para todas as demais regras obrigatórias.

## Composição do set

- [Composição do primeiro set](composicao_set_inicial_proposta.md) — PROPOSTA de quantidade e distribuição; não aprova set de 60 criaturas, tipos duplos ou recursos totais.


## Ferramentas e critérios complementares

- [Composição do primeiro set](composicao_set_inicial_proposta.md) — proposta de quantidade e distribuição; não aprova tamanho do set.
- [Qualidade visual de cartas](qualidade_visual_proposta.md) — critérios de avaliação; não aprova tamanho físico ou acabamento final.
- [Checklist de revisão de cartas](checklist_revisao_cartas_proposta.md) — checklist de conferência; não aprova cartas.
- Execute `node scripts/validate-cards.js` para validar campos essenciais e identificadores do banco.
- Execute `node scripts/validate-card-assets.js` para verificar referências a arquivos e estrutura básica dos SVGs.
- Consulte `CARTAS/schema_cartas.json` para a estrutura de referência do banco; execute `node scripts/validate-card-schema.js` para checagens estruturais básicas.
- Execute `node scripts/list-cards.js` para listar os dados registrados das cartas.
