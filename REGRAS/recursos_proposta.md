# Sistema de recursos: Fagulhas e Mana complementar

**Status: PROPOSTA DE DIREÇÃO — conceito discutido e autorizado pelo criador para desenvolvimento; regras operacionais e números ainda não aprovados.**

## Objetivo de design

O sistema de recursos deve favorecer estratégia e decisões dos jogadores, reduzindo a chance de uma partida ser decidida apenas pela compra aleatória de cartas de recurso. O jogador deve conseguir realizar as jogadas fundamentais sem depender de encontrar uma carta específica no deck.

A proposta trabalha com dois recursos de funções diferentes:

- **Fagulhas:** recurso central e universal do jogo, disponibilizado por uma mecânica própria do TCG.
- **Mana:** recurso complementar, presente em cartas do deck, que pode ser combinado com Fagulhas para potencializar jogadas e efeitos específicos.

Mana não substitui Fagulhas e não deve ser requisito geral para invocar criaturas ou realizar as ações fundamentais do jogo.

## 1. Fagulhas — recurso central

Fagulhas são a base do sistema de recursos. Todo jogador deve ter acesso a elas por uma regra própria do jogo, sem precisar comprar cartas de Fagulhas ou Mana.

### Princípios desejados

- O acesso às Fagulhas não depende da ordem de compra do deck.
- As jogadas fundamentais devem ser planejadas em torno desse recurso universal.
- O gerenciamento das Fagulhas deve criar decisões: gastar agora, guardar para depois ou priorizar determinada jogada.
- A geração e a disponibilidade de Fagulhas devem permitir planejamento estratégico, sem tornar a sequência de turnos excessivamente automática.
- O sistema deve ser claro e fácil de acompanhar fisicamente.

### Ainda não definido

- quantidade inicial;
- quantidade recebida por turno e momento de recebimento;
- limite de reserva;
- se o recurso não gasto permanece entre turnos;
- regras de pagamento e recuperação;
- eventual diferença ou compensação entre quem começa e quem joga depois.

Nenhum valor numérico é aprovado por esta proposta.

## 2. Mana — recurso complementar e potencializador

Mana aparece em cartas incluídas no deck. Ela oferece possibilidades adicionais, mas não é a fonte universal necessária para que o jogador consiga jogar.

### Princípios desejados

- Mana é opcional na construção do deck.
- Cartas e estratégias fundamentais devem funcionar sem Mana.
- Certas cartas podem permitir ou oferecer efeitos adicionais quando o jogador combina Mana com o custo em Fagulhas.
- A Mana deve ampliar opções táticas, criar sinergias e recompensar escolhas de construção de deck — não simplesmente aumentar a eficiência de qualquer carta.
- Incluir Mana no deck tem custo de oportunidade: essas cartas ocupam espaços que poderiam ser usados por outras cartas.
- A ausência de Mana na mão não deve impedir o jogador de executar o plano básico do deck.

### Exemplo ilustrativo (não é regra nem carta aprovada)

Uma criatura pode ter uma habilidade cujo uso básico custa 2 Fagulhas. A carta também pode oferecer uma potencialização opcional: pagando 2 Fagulhas + 1 Mana, o jogador acrescenta um efeito secundário.

Nesse exemplo, a habilidade básica continua disponível sem Mana. A Mana abre uma escolha adicional, em vez de ser uma exigência para a carta funcionar.

### Ainda não definido

- se cartas de Mana ficam em uma zona própria, se são consumidas ao uso ou se haverá outro modelo;
- como são obtidas, armazenadas, ativadas e gastas;
- se uma carta de Mana fornece uma unidade, várias unidades ou um efeito específico;
- se Mana pode potencializar qualquer carta ou somente cartas com interação expressa;
- limites de acúmulo e frequência de uso.

Essas decisões dependem de protótipos e testes. Esta proposta não escolhe ainda um modelo operacional.

## 3. Relação entre Fagulhas e Mana

A distinção de função é central:

| Aspecto | Fagulhas | Mana |
|---|---|---|
| Papel | Recurso central e universal | Recurso complementar |
| Origem | Mecânica própria do jogo | Cartas incluídas no deck |
| Necessidade | Base para as jogadas fundamentais | Opcional |
| Uso pretendido | Pagar custos básicos e sustentar o jogo | Potencializar efeitos e abrir opções extras |
| Dependência de compra | Não | Sim, conforme o modelo a definir |

Mana deve ser usada em conjunto com Fagulhas nas interações que a mencionarem. Não é proposta como substituta universal das Fagulhas nem como um segundo sistema obrigatório de energia.

## 4. Diretrizes de equilíbrio competitivo

O objetivo não é eliminar toda aleatoriedade — a compra de cartas continuará fazendo parte de um jogo de cartas —, mas evitar que a sorte determine se o jogador consegue ou não participar da partida.

Para impedir que Mana produza um meta dominante ou uma inclusão obrigatória:

- nenhuma estratégia básica deve depender de Mana para funcionar;
- potencializações devem ser situacionais ou envolver escolhas e custos reais;
- cartas de Mana precisam competir por espaço com outras opções relevantes do deck;
- Mana não deve conceder eficiência gratuita e universal;
- deve haver estratégias viáveis que usem pouca ou nenhuma Mana;
- o equilíbrio deve ser avaliado pela diversidade de estratégias e pelos resultados de testes, não apenas pelo custo impresso das cartas.

Uma combinação forte não é automaticamente um problema; torna-se um problema quando sua eficiência e consistência fazem as demais estratégias perderem espaço ou relevância.

## 5. Questões para prototipagem e teste

Os testes devem observar separadamente o funcionamento de cada recurso e a interação entre eles.

### Fagulhas

- O jogador consegue realizar jogadas relevantes ao longo da partida?
- Há turnos em que a reserva fica insuficiente ou excessiva?
- Guardar Fagulhas cria decisões interessantes ou apenas incentiva acumulação?
- A geração favorece excessivamente quem começa?
- O ritmo de recursos acompanha o ritmo do combate?

### Mana

- A inclusão de cartas de Mana cria decisões reais de construção?
- O jogador consegue jogar de forma funcional quando não compra Mana?
- As potencializações são escolhas interessantes ou se tornam obrigatórias?
- O espaço ocupado por Mana no deck é compensado pelas opções que ela oferece?
- Existem estratégias competitivas que não dependem dela?

### Testes comparativos

- usar listas com diferentes níveis de inclusão de Mana, inclusive sem Mana;
- alternar quem começa;
- registrar mãos e turnos em que a falta de Mana impediu apenas uma potencialização versus aqueles em que impediu uma jogada fundamental;
- registrar Fagulhas sobrando, faltando ou sendo guardadas;
- testar estratégias agressivas, lentas e de controle;
- observar diversidade de planos de jogo, consistência e frequência de combinações dominantes.

Uma amostra inicial de partidas serve para encontrar problemas e orientar ajustes; não deve ser tratada, isoladamente, como prova de equilíbrio competitivo.

## 6. Decisões em aberto

- funcionamento numérico e progressão da reserva de Fagulhas;
- armazenamento e persistência das Fagulhas;
- forma física e operacional das cartas de Mana;
- zona própria, consumo ou outro modelo para Mana;
- custos e limites das potencializações;
- quais tipos de carta podem interagir com Mana;
- proporção de cartas de Mana nos decks;
- regras de compra, mão inicial e tamanho do deck;
- compensação de iniciativa, se necessária;
- critérios e quantidade de testes antes de aprovar números.

## Escopo desta proposta

Esta proposta registra a direção de design: **Fagulhas como recurso central, universal e independente da compra; Mana como recurso opcional, presente no deck e combinado com Fagulhas para potencializar efeitos.**

Ela não aprova números, custos, limites, zonas, regras de consumo ou cartas específicas. Essas definições permanecem em aberto para discussão e prototipagem.
