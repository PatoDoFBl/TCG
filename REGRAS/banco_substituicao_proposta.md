# Banco e substituição de criaturas

**Status: PROPOSTA — não aprovada como regra geral.**

## Objetivo

Testar quantas criaturas podem apoiar a criatura ativa e como uma substituição reage a derrotas sem criar uma reserva inevitável ou um tabuleiro sem custo.

## Hipótese inicial

- uma criatura está ativa;
- há um banco separado;
- o banco pode conter algumas criaturas de suporte;
- substituir a ativa por uma criatura do banco custa Fagulhas;
- após derrotar uma criatura ativa, o controlador escolhe uma criatura da própria mão para substituí-la;
- o banco não substitui automaticamente a criatura derrotada.

Essas hipóteses precisam de números e momentos definidos antes do teste completo.

## Tamanho do banco

As opções a comparar são:

- 1 reserva;
- 2 reservas;
- 3 reservas;
- banco amplo com limite maior;
- banco sem limite até o tamanho do deck.

O registro beta já sugere 3 espaços como ponto inicial, mas não aprova o limite.

## Alternativa A — banco de suporte

Criaturas no banco permanecem fora da batalha, mas podem dar passivas ou recursos.

### Vantagens

- cria planejamento;
- permite variedade sem substituir livremente;
- torna passivas de suporte úteis.

### Desvantagens

- passivas podem ficar escondidas;
- banco pode virar segunda mão;
- múltiplos efeitos podem gerar complexidade.

## Alternativa B — banco puramente ativo

Criaturas no banco são reserva para troca e não dão efeito passivo.

### Vantagens

- regra simples;
- substituição fica mais clara;
- menos passivas simultâneas.

### Desvantagens

- banco pode parecer uma mão aberta;
- sem custo, trocar pode ser automático;
- funções de suporte perdem utilidade.

## Alternativa C — banco misto

Algumas criaturas dão passiva no banco, outras não, conforme texto.

### Vantagens

- permite cartas variadas;
- cria sinergias;
- diferencia suporte e reserva.

### Desvantagens

- informação passa a ocupar mais do tabuleiro;
- passivas podem ser esquecidas;
- requisito de custo precisa ser claro.

## Troca da criatura ativa

O custo de troca deve ser testado entre:

- nenhuma Fagulha;
- 1 Fagulha;
- 2 Fagulhas;
- custo crescente por troca;
- custo baseado na criatura;
- troca gratuita uma vez por turno.

Troca gratuita pode ser útil, mas pode permitir escapar do conflito sem consequência.

## Substituição após derrota

As opções são:

- escolher criatura da mão gratuitamente;
- escolher criatura da mão pagando Fagulhas;
- promover criatura do banco;
- revelar uma quantidade limitada de cartas;
- perder o turno e substituir no próximo;
- substituição imediata com punição pequena.

## Entrada na mão vazia

O procedimento ainda não foi definido. O protótipo deve testar:

- derrota imediata se não houver criatura disponível;
- compra temporária;
- banco como reserva de emergência;
- penalidade ao jogador sem substituta;
- perda da criatura ativa como ponto de vitória.

## Riscos

- banco grande cria substituição excessiva;
- troca gratuita vira “fugir sem fim”;
- escolha na mão recompensa deck aberto;
- passivas no banco multiplicam sinergias;
- substituição imediata cria bola de neve;
- entrar em campo pode ativar poder ou dano sem regra clara.

## Plano de teste

1. Testar banco com 1, 2 e 3 reservas.
2. Comparar custo de troca em 0, 1 e 2 Fagulhas.
3. Testar substituição da mão e do banco.
4. Registrar quantas vezes o jogador trocou em cada partida.
5. Medir duração de turno quando o banco tinha passivas.
6. Testar derrota sem criatura na mão.
7. Separar decks rápidos e lentos.

## Critérios para revisão

- trocar exige uma decisão real;
- derrota gera oportunidade ao oponente;
- passivas no banco são compreendidas;
- substituição não elimina a ação da criatura derrotada;
- banco não vira uma mão vazia sem custo;
- nenhuma configuração cria partidas com mais tempo sem ação.
