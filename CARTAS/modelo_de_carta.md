# Modelo de carta

**Status: modelo inicial; campos sujeitos a revisão.**

- **Código da carta (EE/CCC):**
- **Número da edição (EE):**
- **Número da carta na edição (CCC):**
- **Nome:**
- **Coleção:**
- **Edição:**
- **Tipo/subtipo:**
- **Elemento:**
- **Raridade:** (usar obrigatoriamente o símbolo do arquivo `padrao_raridades.svg`)
- **Tratamento artístico:** (tradicional / Full Art / outro aprovado)
- **Variante especial:** (nenhuma / Arte Alternativa / Arte Secreta)
- **Custo:**
- **Ataque/poder:**
- **Vida/resistência:**
- **Palavras-chave:**
- **Efeito:**
- **Texto de ambientação:**
- **Descrição visual:**
- **Imagem final aprovada:**
- **Status:** PROPOSTA / EM TESTE / APROVADO / DESCARTADO
- **Versão e notas de teste:**

## Regras
- O código segue o formato **EE/CCC**: dois dígitos para a edição e três dígitos para a posição sequencial da carta dentro daquela edição.
- Exemplo: **01/003** = carta **003** da edição **01**.
- Os campos EE e CCC devem ser armazenados separadamente como número da edição e número da carta; o código combinado é a identificação de colecionador.
- Não inverter os componentes: o primeiro número sempre identifica a edição; o segundo sempre identifica a carta dentro dela.
- Consultar e usar fielmente `CARTAS/padrao_raridades.svg` em toda carta. Não redesenhar nem modificar o arquivo.
- O símbolo oficial de raridade deve aparecer na própria face da carta; texto isolado não basta.
- Raridade e tratamento artístico são independentes. Uma carta Comum pode ser Full Art, Arte Alternativa ou Arte Secreta.
- Variantes cosméticas mantêm as mesmas características competitivas da carta regular, conforme diretriz aprovada pelo proprietário.
- Só adicionar a imagem ao banco de dados como definitiva após aprovação explícita do proprietário.
- Consultar [protocolo_de_cartas.md](protocolo_de_cartas.md) para todas as demais regras obrigatórias.

## Schema do banco

`CARTAS/schema_cartas.json` descreve a estrutura do objeto `cartas.json`. O schema não aprova conteúdo de jogo:

- campos obrigatórios de identificação continuam registrados;
- raridade permanece limitada à escala visual do projeto;
- `rarity_symbol_source` aponta exclusivamente para `CARTAS/padrao_raridades.svg`;
- campos novos podem ser adicionados enquanto o design estiver em desenvolvimento.
