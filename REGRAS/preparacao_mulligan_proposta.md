# Preparação de partida, mão inicial e mulligan

**Status: PROPOSTA — não aprovada como regra.**

## Objetivo

Reduzir mãos sem jogada, repetição de resultado e vantagem do jogador inicial antes de fixar tamanho de deck, compra ou vitória.

## Variáveis a decidir

- tamanho do deck;
- número de cópias permitidas por carta;
- mão inicial;
- limite de mulligans;
- compra inicial;
- ordem de escolha de jogador inicial;
- regra para recompra ou redução da mão;
- compra e recursos no primeiro turno.

## Hipótese mínima para teste

Cada jogador embaralha uma lista de teste com o mesmo tamanho e embaralha 7 cartas. Depois da revelação inicial, um mulligan pode ser realizado uma vez, desde que os decks tenham pelo menos uma criatura em batalha válida.

Nesta hipótese:

- a mão inicial tem 7 cartas;
- cada jogador pode fazer até 1 mulligan;
- ao fazer mulligan, embaralha a mão inteira e compra 6 cartas;
- o segundo mulligan não é permitido;
- o jogador que começa pela iniciativa não compra uma carta adicional no primeiro turno;
- o jogador que começa por último compra uma carta adicional no primeiro turno;
- todas essas quantidades são provisórias e existem apenas para comparação.

Os números podem mudar, mas não devem ser escolhidos antes de verificar a frequência de mãos travadas e a vantagem inicial.

## Alternativas

### Mulligan parcial

Colocar algumas cartas no fim do deck e comprar a mesma quantidade. Essa opção reduz perda de recursos, mas pode ser difícil de testar em mesa sem supervisão.

### Mulligan completo

Embaralhar toda a mão e comprar menos cartas. É simples e fácil de explicar, mas pode punir jogadores que já possuem uma mão utilizável.

### Regra de London

Comprar uma mão maior e deixar cartas no fim do deck. Pode reduzir variações, mas adiciona uma decisão e não combina necessariamente com decks pequenos.

### Mão inicial sem mulligan

Reduz opções e torna a construção e compra mais importantes. Pode produzir mais partidas sem resposta.

## Compensações para vantagem inicial

1. Segundo jogador compra uma carta extra no primeiro turno.
2. Primeiro jogador ganha menos recurso no primeiro turno.
3. Primeiro jogador não pode atacar no primeiro turno.
4. Sorteio alterna a iniciativa a cada partida.
5. Mão inicial do segundo jogador é uma carta maior.

As alternativas não são cumulativas até que o protótipo indique que uma delas é necessária.

## Vantagens esperadas

- menos partidas decididas antes da primeira ação;
- mais decks testados em condições comparáveis;
- melhor leitura de consistência e variância;
- regras mais simples para iniciantes.

## Riscos e abusos possíveis

- mulligans excessivos tornam a mão inicial artificial;
- recompra pode esconder copy paste de deck ou falta de criaturas;
- compra extra no primeiro turno pode criar vantagem excessiva ao segundo jogador;
- perda de cartas pode favorecer decks agressivos;
- tamanho de deck pode mudar a frequência de compra em quantidade suficiente para invalidar os testes.

## Plano de teste

1. Testar 60, 40 e 30 cartas apenas depois de proteger o restante das variáveis.
2. Registrar mãos travadas sem mulligan e com o método definido.
3. Comparar a taxa de vitória do primeiro jogador em pelo menos 40 partidas por configuração.
4. Alternar o jogador inicial e registrar o deck usado.
5. Separar resultados de decks agressivos, lentos e de controle, sem aprovar um tipo de deck vencedor.
6. Não estimar equilíbrio com base em menos de 20 partidas por configuração.

## Critérios para revisão

- taxas de mão sem ação inferior ao limite definido pelo criador;
- diferença moderada ou ausente de vitória entre primeiro e segundo jogador;
- mulligan compreendido sem consulta externa;
- nenhuma compensação sozinha parecer mais forte do que o problema que tenta resolver.
