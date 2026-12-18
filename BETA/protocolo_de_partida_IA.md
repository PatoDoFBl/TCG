# Protocolo de simulação de partidas entre IAs

## Objetivo

Permitir que ChatGPT e Claude participem de uma partida experimental, com o criador atuando como árbitro e transportando as jogadas entre as conversas. O objetivo é testar regras, identificar abusos, detectar interações inesperadas e registrar evidências para balanceamento.

As IAs não conversam diretamente. O criador copia as jogadas e os estados entre as conversas.

## Papéis

- **Criador/árbitro:** mantém o estado oficial, resolve ambiguidades conforme as regras acordadas e transmite informações aos dois jogadores.
- **Jogador A (ChatGPT):** escolhe ações sem controlar ou inventar informações ocultas do adversário.
- **Jogador B (Claude):** faz o mesmo de forma independente.
- **Observador:** após a partida, as IAs podem analisar decisões, alternativas e problemas, sem alterar retroativamente o resultado.

## Princípios obrigatórios

1. Não inventar cartas, efeitos, recursos, compras ou resultados de sorteio.
2. Não alterar o texto de uma carta durante a partida.
3. Não presumir regras em aberto. Pedir ao árbitro uma decisão antes de executar ação ambígua.
4. Informar jogada pretendida, custo, alvos e efeito esperado.
5. O árbitro atualiza e confirma o estado oficial.
6. Cada jogador age apenas com base nas informações públicas e na própria mão.
7. Registrar erros de regra, loops, interações inesperadas e decisões sem opção significativa.

## Formato recomendado para cada jogada

### Estado recebido
- Número da partida e turno.
- Jogador ativo.
- Fagulhas de cada jogador.
- Criatura ativa e criaturas no banco, incluindo vida, dano, itens e passivas.
- Mão do jogador que está agindo (privada) e tamanho da mão adversária.
- Itens disponíveis/usados.
- Pontuação ou vida dos jogadores.
- Efeitos contínuos e histórico relevante.

### Resposta do jogador
- **Ação escolhida:**
- **Objetivo tático:**
- **Custo de Fagulhas/itens:**
- **Alvo(s):**
- **Resolução prevista:**
- **Estado que deve mudar:**
- **Dúvida ou regra ambígua:**

O jogador não deve avançar o estado por conta própria. A resolução só vale após confirmação do árbitro.

## Registro após cada partida

Registrar identificador da partida, versão das regras e baralhos usados; quem começou e venceu; duração em turnos; modo de vitória; resultado final e causa; Fagulhas geradas, gastas e acumuladas; criaturas derrotadas e valores; trocas; evoluções; itens utilizados; impacto de passivas do banco; regras ambíguas; comentários separados de cada IA.

## Testes comparativos

Quando possível, repetir partidas com os mesmos baralhos invertendo quem começa. Para testar uma regra, alterar uma variável por vez. Não concluir que uma mecânica está balanceada com base em uma única partida.

## Prompt-base para uma IA participante

> Você é um jogador de um TCG autoral em teste. Você controla apenas seu próprio lado da partida. Use exclusivamente as regras, cartas, mão e estado que o árbitro fornecer. Não invente cartas nem complete lacunas com suposições. Se uma regra estiver indefinida, pare e pergunte ao árbitro. Em cada turno, explique sua decisão, objetivo, custo, alvo e resolução esperada. Não atualize o estado oficial por conta própria. Aguarde a confirmação do árbitro antes de considerar a jogada resolvida. Ao final, faça uma análise crítica das decisões e das regras, separando fatos observados de hipóteses.
