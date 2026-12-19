# Métricas mínimas de playtest

**Status: PROPOSTA — não aprova regras de balanceamento.**

## Objetivo

Criar um registro suficiente para comparar partidas sem confundir opinião, resultado e evidência. O beta já possui uma ficha ampla; esta proposta organiza quais dados são obrigatórios e quais são comentários.

## Identificação da sessão

- versão das regras;
- número da partida;
- data;
- jogadores;
- baralho ou preset usado;
- tamanho do deck;
- variante de recurso;
- variante de vitória;
- variante de banco;
- variante de evolução;
- quem começou;
- se houve mulligan;
- duração real;
- duração em turnos.

## Estado inicial

Registrar apenas dados observáveis:

- mão inicial;
- criatura ativa inicial;
- criaturas no banco;
- Fagulhas iniciais;
- itens iniciais;
- primeira ação escolhida;
- primeira ação disponível.

Em testes automatizados ou com IAs, o árbitro confirma o estado recebido antes da jogada.

## Métricas por turno

| Métrica | Uso |
|---|---|
| ações declaradas | verificar se o turno tem escolha suficiente |
| ações disponíveis | medir custo de oportunidade |
| ações sem opção significativa | identificar turnos travados |
| Fagulhas ganhas | testar geração |
| Fagulhas gastas | testar curva |
| Fagulhas acumuladas | testar risco de reserva |
| compras realizadas | medir dependência de sorte |
| trocas realizadas | verificar custo e uso |
| evoluções realizadas | medir frequência e valor |
| itens usados | medir diversidade |
| criaturas derrotadas | comparar ritmo |
| dano aplicado | validar escala |
| dano evitado | medir controle e defesa |

## Resultado da partida

Registrar:

- vencedor;
- modo de vitória;
- turno da vitória;
- diferença de criaturas derrotadas;
- diferença de vida ou estabilidade;
- turno da última mudança relevante;
- quantidade de vezes em que o primeiro jogador venceu;
- duração fora do padrão;
- condições atípicas.

Não registrar apenas “partida divertida” ou “deck bom”. Essas opiniões podem aparecer em uma seção separada.

## Métricas de decisão

Após cada decisão relevante, registrar:

- ação escolhida;
- objetivo tático;
- duas alternativas consideradas;
- custo;
- alvo;
- resultado observado;
- dúvida ou ambiguidade;
- tempo necessário para resolver.

Isso permite distinguir uma mecânica ruim de uma regra mal explicada.

## Métricas de regra

Separar problemas em categorias:

- ambiguidade;
- loophole;
- loop;
- ordem de resolução;
- informação escondida;
- texto de carta;
- exceção não documentada;
- erro de interpretação;
- arbitrariedade.

Cada erro deve ter reprodução curta e estado de mesa mínimo.

## Métricas de experiência

As opiniões devem usar uma escala fixa e indicar a amostra.

Proposta inicial:

- 1 — confuso ou sem interesse;
- 2 — difícil de compreender;
- 3 — aceitável;
- 4 — claro e interessante;
- 5 — claro, estratégico e divertido.

Avaliar separadamente:

- clareza;
- ritmo;
- complexidade;
- controle do jogador;
- sensação de vitória;
- efeito da sorte;
- qualidade dos turnos;
- vontade de jogar novamente.

## Amostra mínima

Antes de concluir qualquer balanceamento:

- pelo menos 20 partidas por variante;
- alternância de jogador inicial;
- mais de um baralho por lado;
- mais de um jogador ou árbitro;
- resultados negativos registrados;
- condições atípicas descritas;
- nenhuma conclusão de raridade baseada em uma sessão.

## Registro de comparação

Para comparar duas regras, a ficha deve manter iguais:

- baralhos;
- tamanho de deck;
- mão inicial;
- turno inicial;
- recurso;
- modo de vitória;
- banco;
- evolução;
- árbitro;
- duração máxima.

Alterar uma variável por vez.

## Separação entre fatos e hipóteses

O registro final deve conter três seções:

1. **Fatos observados:** estado, ação e resultado.
2. **Hipóteses:** explicação possível do resultado.
3. **Ações sugeridas:** próxima alteração ou teste.

O campo “Análise ChatGPT” e o campo equivalente não substituem fatos nem aprovações.
