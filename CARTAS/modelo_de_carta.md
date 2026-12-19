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
- **Variantes artísticas:** (nenhuma / Arte Alternativa / Arte Secreta; podem ser combinadas conforme decisão aprovada)
- **Acabamentos cosméticos:** (ex.: Foil; não alteram a jogabilidade)
- **Edição especial:** (nenhuma / Founder Edition / outro identificador aprovado; não é raridade)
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
- Variantes artísticas, acabamentos e identificadores de edição são dimensões distintas da raridade e não alteram a jogabilidade, salvo decisão explícita em contrário do proprietário.
- Variantes cosméticas mantêm as mesmas características competitivas da carta regular, conforme diretriz aprovada pelo proprietário.
- Só adicionar a imagem ao banco de dados como definitiva após aprovação explícita do proprietário.
- Consultar [protocolo_de_cartas.md](protocolo_de_cartas.md) para todas as demais regras obrigatórias.

## Template-base e edição visual

`CARTAS/template_base.svg` é o modelo reutilizável para a frente das cartas. Ele separa visualmente:

- nome e tipo;
- vida;
- elemento;
- símbolo de raridade;
- ilustração;
- dois poderes e seus custos;
- identificador `EE/CCC`;
- coleção e edição;
- selos cosméticos opcionais.

Ao editar o modelo:

1. Substitua apenas os textos, números e imagens, mantendo margens e proporções.
2. Escolha o símbolo de raridade no `<g id="rarity-symbol-slot">`; use um dos IDs definidos em `<defs>`: comum, incomum, rara, épica ou lendária.
3. Não reproduza o símbolo manualmente. Copie os grupos diretamente do padrão oficial `CARTAS/padrao_raridades.svg`.
4. Use uma arte final aprovada no campo de ilustração. O slot atual é provisório até existir aprovações específicas.
5. Mantenha vida, custos e limites visivelmente em aberto quando ainda não houver aprovação em `DECISOES.md`.
6. Tratamentos como Foil, Full Art, Arte Alternativa, Arte Secreta e Founder Edition não mudam automaticamente a raridade nem os atributos competitivos.
