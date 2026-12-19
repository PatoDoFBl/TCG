# Estrutura mínima de turno e combate

**Status: PROPOSTA — não aprovada como regra.**

## Objetivo

Testar uma estrutura curta o suficiente para partidas de cerca de 15 minutos, sem fixar premissas que ainda dependem de outros sistemas, como Fagulhas, evolução e entrada em campo.

## Hipótese de funcionamento

Esta proposta separa o turno em três momentos claros:

1. **Início:** compra, recuperação automática descrita por efeitos e ações gratuitas de preparação.
2. **Ação:** colocar criaturas ou recursos, ativar poderes e mover uma criatura para a posição de batalha.
3. **Ataque:** declarar um ataque, resolver respostas e aplicar dano.

O jogador que começa não declara ataque no primeiro turno. Em vez disso, ele prepara o tabuleiro e encerra a fase de ação. A regra é temporária para validar vantagem inicial e pode ser substituída por compra extra, recurso inicial ou iniciativa alternada.

Uma criatura evolui como uma ação única no turno. Enquanto esta hipótese estiver em teste:

- evoluir não permite declarar ataque naquele turno;
- a criatura não pode usar outra ação que substitua evolução no mesmo turno;
- respostas e efeitos já ativos não são alterados pela escolha de evoluir;
- uma criatura recém-evoluída não pode atacar no turno em que evoluiu.

Uma criatura em batalha por vez é assumida. Ao derrotar uma criatura:

- ela é removida conforme a regra de derrota ainda a definir;
- o jogador que venceu pode substituir imediatamente a criatura em batalha;
- o jogo termina ao derrotar três criaturas do oponente.

## Vantagens esperadas

- Reduz turnos ambíguos e textos excessivos.
- Dá ao primeiro turno um custo claro, mais fácil de comparar em testes.
- Torna evolução uma escolha estratégica em vez de um bônus gratuito.
- Separa preparação, ações e ataque sem exigir uma grande quantidade de fases.

## Riscos e abusos possíveis

- Evoluir pode ser inútil se preparar mão e recursos for mais valioso.
- O primeiro jogador pode continuar forte mesmo sem atacar no primeiro turno.
- Turnos sem iniciativa ou ações obrigatórias podem parecer vazios.
- A regra “não atacar no primeiro turno” pode favorecer decks lentos que não precisam agir cedo.
- A substituição imediata após derrota pode criar efeito bola de neve.
- Jogadores podem interpretar “ação” de modo diferente de compra, resposta e ativação automática.

## Alternativas

1. **Primeiro turno sem ataque:** a opção desta proposta.
2. **Iniciativa alternada:** o primeiro jogador começa sem ataque apenas na primeira partida; a partida seguinte inverte.
3. **Compra ou recurso inicial ao segundo jogador:** manter ataque no primeiro turno, mas compensar o jogador que começa por último.
4. **Evolução paralela a uma ação:** permitir evolução e ataque no mesmo turno quando o jogo ficar muito lento.
5. **Evolução como gasto de turno inteiro:** testar a versão mais restrita, em que nenhum ataque ou ação principal é permitido.

## Impactos

- Define onde respostas a ataques podem ser declaradas.
- Afeta recursos, compra, entrada de criaturas e substituição após derrota.
- Pode mudar diretamente testes de balanceamento de cartas Arcano, Itens e criaturas rápidas.
- Não aprova vida, dano, custo de evolução, recurso, tamanho de deck ou duração oficial.

## Plano de teste

- Jogar partidas rápidas em protótipo com e sem a restrição de ataque no primeiro turno.
- Registrar duração, criaturas derrotadas, ações inúteis e vantagem do jogador inicial.
- Testar evolução em pelo menos cinco combinações de recurso e custo.
- Comparar substituição imediata com substituição no próximo turno.
- Registrar resultados negativos e condições atípicas; não inferir balanceamento de uma única partida.

## Critérios para revisão

A proposta avança apenas se parecer clara em mesa, reduzir ambiguidade e não criar uma vantagem consistente acima de 55% para o primeiro jogador em uma amostra mínima definida pelo criador.
