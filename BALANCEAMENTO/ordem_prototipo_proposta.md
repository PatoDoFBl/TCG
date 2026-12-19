# Ordem recomendada para prototipar

**Status: PROPOSTA — não aprovada como processo oficial.**

## Objetivo

Evitar testes que dependem de regras ainda inexistentes e separar decisões que podem ser tomadas só depois de dados.

## Fase 1 — loop central

Fechar um protótipo mínimo de:

- turnos;
- primeiro jogador;
- criatura ativa;
- ataque;
- dano;
- derrota;
- substituição;
- vitória.

Não incluir recursos, evolução ou tipos até o loop básico funcionar.

Critério de saída:

- uma partida pode terminar sem árbitro inventando regra;
- duração é medida;
- um jogador entende como vencer;
- respostas têm ordem clara.

## Fase 2 — preparação e banco

Testar:

- mão inicial;
- mulligan;
- banco;
- troca;
- mão vazia;
- efeitos passivos.

Critério de saída:

- nenhum turno fica vazio por falta de ação;
- substituição não elimina decisão;
- tamanho de banco tem uma opção líder.

## Fase 3 — economia

Testar:

- Fagulhas ou energia;
- reserva inicial;
- ganho por turno;
- limite;
- custo de troca;
- custos de poder.

Critério de saída:

- recurso cria decisão;
- falta de recurso não bloqueia toda partida;
- acumular recurso não gera curva automática.

## Fase 4 — evolução

Testar:

- evolução como ação;
- turno inteiro;
- dano mantido;
- evolução com Item;
- substituição;
- custo.

Critério de saída:

- evolução é usada por mais de um arquétipo;
- não elimina toda ação no turno;
- não cria efeito bola de neve.

## Fase 5 — Itens

Testar:

- equipamentos;
- transplantes;
- consumíveis;
- uso por turno;
- remoção;
- Itens ocultos.

Critério de saída:

- cada categoria tem regra própria;
- nenhuma categoria exige exceção invisível;
- Item oculto não vira Armadilha.

## Fase 6 — tipos e arquétipos

Testar:

- ciclo Terra, Fogo e Ar;
- Arcano neutro;
- vantagens pequenas;
- criatura simples;
- criatura dupla;
- tanque, vidro, suporte e controle.

Critério de saída:

- tipos não dominam atributos;
- arquétipos são diferentes em mesa;
- desvantagem não exige texto excessivo.

## Fase 7 — deckbuilding

Testar:

- tamanho de deck;
- cópias permitidas;
- mão inicial;
- mulligan;
- consistência;
- cartas de recurso.

Critério de saída:

- deck viável não depende de raridade;
- mãos sem ação ficam baixas;
- tamanho tem uma opção compatível com duração.

## Fase 8 — set e coleção

Só depois de fechar o loop:

- quantidade de criaturas;
- tipos simples e duplos;
- raridades;
- boosters;
- variantes;
- troca;
- duplicatas;
- produção física.

Critério de saída:

- rareza não altera poder;
- set cabe no deck e booster;
- produção tem custo conhecido;
- variante é identificável.

## Registro obrigatório

Cada fase deve registrar:

- versão das regras;
- variante testada;
- baralhos;
- número de partidas;
- jogador inicial;
- duração;
- problemas;
- decisões rejeitadas;
- hipóteses não confirmadas;
- próxima alteração.

## O que não testar antes

- raridades e boosters antes do deck;
- arte final antes do layout mínimo;
- fornecedor antes do papel e corte;
- universo completo antes do loop;
- personagem canônico antes do tipo e identidade visual;
- pay-to-win antes de balanceamento de cartas.
