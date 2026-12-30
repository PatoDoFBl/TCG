# Registro e plano de testes — Beta 0.1

**Status: matriz de testes e ficha de registro.** Há partidas de teste realizadas, mas apenas parte dos resultados está consolidada neste arquivo. Não trate a ausência de uma ficha preenchida aqui como prova de que nenhum teste ocorreu.

## Objetivo

Descobrir se o ciclo central da partida é divertido, compreensível e estratégico antes de expandir o conjunto de cartas.

## Princípios

- Testar poucas mecânicas por vez.
- Alterar uma variável por experimento.
- Registrar resultados observáveis, não apenas impressões.
- Repetir testes com os jogadores alternando quem começa.
- Não transformar resultado de uma partida em regra definitiva.

## Variáveis prioritárias

| Sistema | Hipóteses/variantes | O que observar |
|---|---|---|
| Banco | 2, 3 ou 4 espaços de reserva | Variedade de respostas, duração do turno, peso das passivas |
| Fagulhas | Diferentes ganhos e limites | Frequência de habilidades caras, turnos de espera, sensação de risco/recompensa |
| Troca | Diferentes custos de Fagulhas | Se trocar é uma decisão real ou ação automática |
| Vitória | Três derrotas; cinco derrotas em teste; dano ao jogador pelo valor da criatura | Duração, clareza e incentivo para arriscar criaturas valiosas |
| Evolução | Consome ação principal/turno, preservando ou não ações secundárias | Frequência de evolução e custo de oportunidade |
| Itens | Diferentes quantidades e métodos de seleção | Impacto da aleatoriedade inicial, diversidade e desperdício |
| Passivas do banco | Nenhuma, poucas ou várias | Complexidade e impacto estratégico |
| Sobrevivente | Benefício ao sofrer dano e ficar com 2 ou menos de vida | Se cria viradas interessantes ou prolonga excessivamente a partida |

## Ficha de partida

- ID da partida:
- Versão das regras:
- Data:
- Jogador A / baralho:
- Jogador B / baralho:
- Modo de vitória:
- Número de espaços no banco:
- Quem começou:
- Turnos totais:
- Vencedor:
- Condição de vitória:
- Fagulhas geradas/gastas/acumuladas:
- Trocas realizadas:
- Evoluções realizadas:
- Itens usados:
- Criaturas derrotadas:
- Efeitos de banco relevantes:
- Habilidades de sobrevivente ativadas:
- Regras ambíguas ou erros:
- Observações do árbitro:
- Análise ChatGPT:
- Análise Claude:

## Questões que precisam ser resolvidas ou confirmadas em cada versão

1. Fluxo e ordem exata do turno.
2. Compra de cartas e tamanho inicial da mão.
3. Ganho inicial e ganho por turno de Fagulhas.
4. Limite de Fagulhas (ou ausência de limite).
5. Quantidade exata de espaços no banco para o teste.
6. Custo e janela para trocar a criatura ativa.
7. Como e quando criaturas são colocadas no banco.
8. Procedimento de derrota e substituição por carta da mão.
9. O que ocorre quando não há criatura na mão para substituir.
10. Como os itens iniciais são selecionados e usados.
11. Vida/estabilidade do jogador e valores das criaturas em modos alternativos.
12. Regras de alvo, dano e modificadores de tipo.
13. Condição exata de ativação da habilidade de sobrevivente.
14. Requisitos e momento permitido para evoluir.

## Resultado dos testes

Consolidar neste espaço as fichas das partidas já realizadas, preservando a versão das regras utilizada. Não preencher resultados retroativamente por memória incompleta; conferir os registros originais antes de transcrever.

## Combate 02

**EM TESTE** • Catálogo 2ad6f7f • Simulação determinística de combate.

Com uma Fagulha por turno próprio e sem dano mínimo, 01/025 e 01/032 conseguem anular mutuamente todos os ataques a partir do segundo turno. Aplique o piso da seção 8 da beta. Limite do ensaio de seis turnos seguidos sem dano ou 400 turnos no total. Atingir um limite significa falha do teste.

- A revisado — 025, 021, 052, 033, 020.
- B revisado — 032, 039, 053, 035, 026.
- Para reproduzir os times anteriores, troque 052 e 039. A primeira criatura começa ativa, as três seguintes no banco e a última em espera. Promova em ordem. Comece com zero Fagulhas, ganhe uma no início do próprio turno e mantenha o saldo. Use um contador decimal por jogador. A primeira equipe a derrotar cinco criaturas vence.
- Uma ação por turno. Prefira o poder ofensivo disponível quando o dano base nominal não bastar para derrotar e o poder não causar autoderrota. Use reação contra ataque base quando reduzir dano. Poderes causam dano direto. Sem trocas voluntárias, cura, compras, itens ou táticas neste ensaio.

Execute `python3 scripts/combate_beta.py` com Python 3. A primeira comparação combina as cinco rotações de cada time e alterna o início. A segunda embaralha ambos 50 vezes com semente 2027 e inverte o início a cada par. Os times revisados foram escolhidos após explorar trocas em uma amostra separada.

| Ensaio | Vitórias A antes | Vitórias A depois | Vitórias de quem abre depois | Pico depois |
|---|---:|---:|---:|---:|
| 50 rotações | 10 | 26 | 29 | 20 |
| 100 partidas embaralhadas | 32 | 56 | 60 | 20 |

Todas chegaram ao quinto ponto. O maior saldo observado nos times antigos foi 21. Os saldos dependem da política automatizada e não determinam as probabilidades dos boosters. A vantagem de iniciativa precisa de teste adicional. Não extrapole esses resultados para baralhos completos.

## Combate 03

**[EM TESTE]** Substitui o ensaio 02 para comparação. O simulador anterior tratava Estocada como ação principal. Desconsidere os resultados anteriores para balanceamento. Mantenha as condições do ensaio 02 com os ajustes da seção 8 e troque 01/021 por 01/026 entre os times.

- A — 025, 026, 052, 033, 020 da edição 01.
- B — 032, 039, 053, 035, 021 da edição 01.

Com os times de 02 e Estocada corrigida, quem abre venceu 16.733 de 28.800 sem teto e 16.760 com teto de sete. Com teto, pular o primeiro ganho deu 16.058, dar uma Fagulha inicial ao segundo deu 15.807 e proteger a abertura deu 15.004. Cada alternativa foi testada separadamente. O teto facilita a contagem física. O pico anterior era 23.

Após escolher a troca entre 25 alternativas em 300 pares por troca (semente 121), execute `python scripts/combate_beta.py --todas` para conferir as 120 × 120 ordens dos novos times com ambos os iniciantes. A venceu 14.228, quem abriu venceu 14.600 e todas terminaram entre 29 e 59 turnos. Sem argumentos, o teste rápido cobre 50 rotações e 100 partidas com semente 2027. A política é fixa e os resultados só descrevem essas dez criaturas.
