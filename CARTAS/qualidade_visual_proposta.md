# Qualidade visual de cartas

**Status: PROPOSTA — não aprovada como especificação final.**

## Objetivo

Dar critérios mínimos de avaliação para a frente das cartas, sem substituir o protocolo obrigatório de raridades.

## Dimensões principais

### Legibilidade

- nome reconhecível;
- tipo reconhecível;
- vida ou resistência visível;
- custos legíveis;
- efeitos compreendidos em tamanho físico;
- raridade visível pelo símbolo oficial;
- texto não corta, não colide ou não fica sobre arte de baixo contraste.

### Proporção

O modelo atual usa 630 por 882 pixels.

Antes de aprovar tamanho físico:

- validar sangria;
- validar margem segura;
- validar corte;
- validar espaçamento;
- validar proporção em impressão;
- validar proporção em sleeve.

### Arte

- ilustrar criatura ou elemento original;
- não reproduzir nomes, marcas ou formas distintivas de terceiros;
- manter composição legível;
- não esconder texto importante;
- separar arte principal de moldura;
- manter resolução suficiente para tamanho final.

### Contraste

Testar:

- texto claro sobre fundo claro;
- texto escuro sobre fundo escuro;
- símbolo de raridade;
- custo;
- vida;
- selo cosmético;
- acabamento foil ou brilho.

### Consistência

Todas as cartas devem manter:

- posição do nome;
- posição de vida;
- posição de raridade;
- posição de tipo;
- posição de poderes;
- posição do código;
- margem de corte;
- hierarquia tipográfica.

Criar exceções visuais exige decisão explícita.

## Tratamentos

Foil, Full Art, Arte Alternativa e Arte Secreta são dimensões independentes da raridade.

Um tratamento não pode:

- mudar atributos;
- mudar custo;
- mudar legalidade;
- esconder texto;
- mudar tamanho;
- aproximar variante de nível de raridade.

## Arte principal

Uma imagem só vira arte final após aprovação explícita do proprietário.

Até a aprovação:

- usar `placeholder`;
- manter origem do arquivo;
- registrar hash ou verificação;
- não registrar como imagem definitiva;
- não inventar crédito ou artista.

## Verificação física

Testar em:

- papel comum;
- impressão a jato;
- corte manual;
- sleeve;
- mesa iluminada;
- mesa escura;
- distância de leitura;
- embaralhamento.

## Métricas simples

- 1 — ilegível ou confuso;
- 2 — legível com esforço;
- 3 — aceitável;
- 4 — claro;
- 5 — claro e consistente.

Avaliar separado:

- nome;
- efeito;
- custo;
- vida;
- raridade;
- arte;
- contraste;
- corte.

## Critérios para revisão

- texto compreendido sem ampliar;
- símbolo oficial visível;
- nenhuma informação coberta por arte;
- contraste aprovado em papel comum;
- layout cabe no modelo físico;
- tratamento não altera jogo;
- imagem principal está aprovada.
