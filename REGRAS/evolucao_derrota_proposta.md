# Evolução e recuperação após derrota

**Status: PROPOSTA PARA PROTOTIPAGEM — nenhuma das hipóteses abaixo está aprovada como regra operacional.**

## Objetivo

Investigar como evolução e derrota de criaturas podem criar decisões relevantes sem produzir turnos vazios, vantagem difícil de recuperar ou uma sequência automática de derrotas.

Esta proposta organiza perguntas e variantes de teste. Ela não define a condição de vitória nem transforma hipóteses em regras oficiais.

## 1. Base estrutural já aprovada

A estrutura inicial do jogo estabelece somente que:

- os jogadores realizam turnos alternados;
- cada jogador mantém no máximo uma criatura na posição ativa;
- criaturas adicionais podem permanecer na reserva;
- o combate ocorre entre as criaturas nas posições ativas;
- a forma e o momento de substituir uma criatura ativa ainda serão definidos.

A estrutura aprovada **não** determina condição de vitória, quantidade de criaturas que precisam ser derrotadas, destino de uma criatura derrotada, reposição, evolução, vida, dano ou custos.

## 2. Evolução: hipóteses para testar

O significado operacional de evolução ainda precisa ser definido. Para os primeiros testes, pode-se considerar a hipótese de uma criatura ser substituída por uma forma evoluída correspondente, mas isso não está aprovado.

### Variante A — evolução como ação principal

Evoluir ocupa a ação principal do turno, mas não necessariamente impede ações menores que venham a ser definidas.

**Possíveis vantagens**
- preserva espaço para preparação;
- torna a evolução uma escolha de ritmo;
- evita que toda a sequência do turno fique automaticamente bloqueada.

**Riscos**
- permitir evolução e ataque no mesmo turno pode gerar vantagem excessiva;
- pode ser difícil distinguir ação principal de ações menores antes de essas categorias existirem formalmente.

### Variante B — evolução encerra as ações do turno

Ao evoluir, o jogador não realiza outras ações naquele turno.

**Possíveis vantagens**
- custo de oportunidade claro;
- resolução simples durante os testes;
- cria uma janela de resposta para o oponente.

**Riscos**
- pode produzir turnos pouco ativos;
- evolução pode ficar lenta demais para ser usada;
- outras ações ou recursos disponíveis podem ficar sem função naquele turno.

### Variante C — evolução impede o ataque, mas permite preparação

Evoluir impede o ataque naquele turno, mas permite testar ações preparatórias que não gerem uma vantagem imediata desproporcional.

**Possíveis vantagens**
- mantém decisões durante o turno;
- oferece um custo claro sem interromper toda a atividade.

**Riscos**
- exige definir quais ações são preparatórias;
- pode criar exceções e dificultar a comparação com as outras variantes.

Nenhuma variante é a regra escolhida. A comparação deve observar ritmo, clareza, frequência de uso e vantagem obtida.

## 3. Derrota de uma criatura e reposição

Como existe apenas uma posição ativa por jogador, a derrota da criatura ativa levanta uma questão central: quando e como a próxima criatura assume essa posição?

Variantes para testar:

1. **Reposição imediata:** o jogador escolhe uma criatura da reserva e a coloca na posição ativa assim que a derrota é resolvida.
2. **Reposição no início do próximo turno:** a posição fica sem criatura até o momento definido para a reposição.
3. **Janela de preparação:** o jogador recebe uma oportunidade específica para preparar ou escolher a próxima criatura antes de retomar o combate.

Essas alternativas não pressupõem que a reserva tenha limite específico, nem definem o destino da criatura derrotada. Esses pontos permanecem em aberto.

## 4. Recuperação e risco de vantagem acumulada

A derrota de uma criatura pode colocar o jogador em desvantagem de ritmo. O objetivo dos testes é descobrir se a reposição normal já oferece tempo suficiente para reagir ou se alguma regra adicional seria necessária.

Possíveis mecanismos experimentais, caso os testes indiquem necessidade:

- permitir uma ação de preparação antes do próximo confronto;
- conceder uma oportunidade de reorganizar a reserva;
- ajustar a iniciativa após a derrota de uma criatura;
- criar uma proteção temporária contra uma sequência de derrotas muito rápida.

Não se recomenda aplicar vários mecanismos de recuperação ao mesmo tempo no primeiro teste. Primeiro deve-se medir o resultado da reposição simples; compensações extras podem apagar a vantagem legítima de quem venceu o confronto.

## 5. Plano de prototipagem

1. Usar a estrutura já aprovada: uma criatura ativa por jogador e demais criaturas na reserva.
2. Escolher valores provisórios de vida, dano e recursos apenas para o protótipo, registrando-os como parâmetros de teste.
3. Comparar as três variantes de evolução, mantendo o restante do protótipo tão constante quanto possível.
4. Comparar reposição imediata, reposição no próximo turno e janela de preparação.
5. Alternar quem começa e usar listas equivalentes para reduzir diferenças externas.
6. Registrar turnos sem decisões relevantes, tempo entre derrotas, frequência de evolução e facilidade de recuperação.
7. Só testar compensações adicionais se a reposição simples demonstrar um problema recorrente.

A quantidade de partidas deve ser suficiente para identificar tendências; um número isolado de partidas não comprova equilíbrio. Resultados devem ser registrados por variante e por configuração de deck.

## 6. Decisões expressamente em aberto

- o que conta como evolução e quais cartas podem evoluir;
- se evolução substitui a criatura ativa ou funciona de outra maneira;
- custo, limite e momento de evolução;
- se evoluir consome a ação principal, impede o ataque ou encerra o turno;
- destino da criatura derrotada;
- momento e condições de reposição da criatura ativa;
- existência, tamanho e funcionamento detalhado da reserva;
- necessidade de mecanismos extras de recuperação;
- valores de vida, dano e recursos;
- condição de vitória e qualquer quantidade de derrotas necessária para vencer.

## Critérios para revisão

- evolução tem custo de oportunidade compreensível e não se torna obrigatória nem inútil;
- a derrota da criatura ativa tem uma resolução clara;
- a reposição mantém o jogo em andamento sem apagar o valor do confronto vencido;
- o jogador em desvantagem continua tendo decisões relevantes;
- mecanismos de recuperação não criam uma vantagem maior que a desvantagem que pretendem corrigir;
- as hipóteses podem ser testadas sem depender de decisões ainda não aprovadas.
