# Regras experimentais — Beta 0.1

> **Status: HIPÓTESE DE PROTÓTIPO.** Este documento não representa regras finais. Números, limites e procedimentos ainda precisam ser testados. Onde não há informação suficiente, a regra fica explicitamente em aberto em vez de ser inventada.

## 1. Visão geral

TCG físico de batalhas entre criaturas mágicas. Cada jogador constrói uma equipe, administra Fagulhas, utiliza poderes, itens e evoluções e tenta vencer por meio da derrota das criaturas adversárias. A intenção é combinar decisões táticas de combate com gerenciamento de recursos e preparação de equipe.

## 2. Componentes e baralhos

### Baralho principal
**[DIREÇÃO DO CRIADOR]**
- Até 25 cartas.
- Máximo de 2 cópias de cada carta.
- Pode conter criaturas, evoluções, feitiços e outras cartas especiais.

### Itens
**[DIREÇÃO DO CRIADOR / HIPÓTESE DE IMPLEMENTAÇÃO]**
- Existe uma reserva de cartas de item separada do baralho principal.
- No início da partida, cada jogador recebe 6 itens sorteados de um conjunto maior.
- Esses 6 itens ficam disponíveis durante a partida e cada um pode ser usado uma única vez.
- Três grupos em exploração: equipamentos, transplantes e consumíveis.

**[EM ABERTO]** Definir se os seis itens são sorteados de um baralho de itens pré-construído, se há restrições de composição e como são organizados na mesa.

## 3. Campo e banco

**[DIREÇÃO DO CRIADOR]**
- Cada jogador possui uma criatura ativa.
- Há um banco de criaturas que dá suporte à ativa.
- O banco deve comportar mais criaturas do que a proposta inicial de duas reservas, para aumentar possibilidades de resposta e planejamento.
- Passivas de criaturas no banco podem existir, mas precisam ser usadas com cautela e balanceadas.

**[HIPÓTESE]** Começar os testes com 3 espaços no banco (1 ativa + 3 reservas). Comparar com bancos menores/maiores antes de fixar o limite.

**[EM ABERTO]** Limite definitivo; quais efeitos funcionam do banco; se criaturas no banco podem ser alvo; como e quando criaturas entram no banco.

## 4. Turno e ações

**[HIPÓTESE]** O turno separa uma ação principal de uma ação de item, permitindo evoluir ou usar um poder sem perder completamente a possibilidade de interagir com itens.
- A ação principal pode incluir o uso de um poder ou a evolução de uma criatura.
- A ação de item permite utilizar um item disponível, respeitando suas condições.
- Hipótese inicial: no máximo 1 feitiço por turno, salvo efeitos que permitam exceções.
- Uma carta de feitiço rápido pode futuramente permitir duas ativações de poder na mesma rodada, pagando o custo combinado. Não é uma regra geral.

**[EM ABERTO]** Ordem completa do turno, compra de cartas, ações de preparação, limite de feitiços e interação durante o turno adversário.

## 5. Fagulhas e economia de recursos

**[DIREÇÃO DO CRIADOR]**
- Fagulhas são geradas automaticamente ao longo da partida, sem depender de comprá-las no baralho principal.
- Acumular Fagulhas deve criar risco e recompensa: guardar recursos permite jogadas mais poderosas, mas significa abrir mão de oportunidades imediatas e ficar potencialmente mais vulnerável.
- Criaturas e itens podem gerar, roubar, recuperar, proteger, duplicar ou reduzir o custo de Fagulhas.

**[EM ABERTO]** Quantas Fagulhas cada jogador recebe por turno; limite máximo (se houver); ganho inicial; persistência entre turnos; formas de perda; custos e escala de poder. Não definir um limite baixo antes de testar a intenção central de acumular recursos.

## 6. Criaturas e funções mecânicas

**[DIREÇÃO DO CRIADOR]** As criaturas não precisam pertencer a classes rígidas. Funções como tanque, glass cannon, equilibrada, controladora, suporte e sobrevivente são referências de design, não categorias obrigatórias impressas na carta. Uma criatura pode combinar várias funções.

Exemplos:
- **Tanque:** vida alta, dano menor; pode proteger aliados ou redirecionar dano.
- **Glass cannon:** vida baixa e dano alto; habilidades caras ou dependência de Fagulhas.
- **Equilibrada:** atributos e custos intermediários.
- **Controladora:** interfere em recursos, cartas, habilidades e opções do adversário.
- **Suporte:** fortalece criaturas aliadas ou melhora a economia do time.
- **Sobrevivente:** recebe benefícios quando está em perigo ou quando deveria ser derrotada.

### Mecânica de sobrevivente
**[IDEIA DO CRIADOR]** Uma criatura pode receber um benefício quando sofre dano e termina com 2 ou menos pontos de vida.

**[EM ABERTO]** Definir se ativa ao entrar nessa faixa, sempre que sofrer dano enquanto estiver nela, ou apenas uma vez por partida. O benefício pode ser aumento de dano, defesa, geração de Fagulhas ou outro efeito. Evitar ciclos repetitivos ou tornar a criatura difícil demais de derrotar.

## 7. Poderes

**[DIREÇÃO DO CRIADOR]** Poderes podem ter efeitos além de dano:
- **Ofensivo:** dano direto, dano progressivo, perfuração de defesa.
- **Defensivo:** escudo, redução de dano, cura, redirecionamento.
- **Controle:** impedir ou limitar habilidades, enfraquecer, atrasar evolução.
- **Recursos:** gerar, roubar, recuperar ou proteger Fagulhas; alterar custos.
- **Manipulação:** comprar, descartar, recuperar ou trocar cartas.
- **Suporte:** fortalecer aliados, reduzir custos ou ativar efeitos do banco.

**[HIPÓTESE]** Cada criatura pode ter até dois poderes e, normalmente, o jogador escolhe um poder por turno. Cartas ou efeitos especiais poderão criar exceções.

**[EM ABERTO]** Custos, frequência de ativação, alvos válidos, efeitos que afetam a mão e limites de controle. Efeitos que descartam cartas ou impedem ações exigem cuidado para não retirar do adversário a possibilidade de jogar.

## 8. Combate e tipos

**[EM TESTE]** No [Combate 03](registro_de_testes.md#combate-03), cada jogador começa com zero Fagulhas e ganha uma no início do próprio turno até acumular sete. Somente no primeiro turno da partida, reduza o dano da ação ofensiva em 1, mantendo o mínimo de 1. Isso inclui poder direto e não reduz dano próprio.

Estocada é reação a ataque base, antes do dano, com vida cheia e pagamento de duas Fagulhas. Se os quatro pontos de dano derrotarem o atacante, cancele o ataque, pontue a derrota e promova a próxima criatura se a partida continuar. Poder direto não abre essa janela.


**[EM TESTE] Dano mínimo do ataque base.** Se o dano do ataque base for positivo antes das reduções e prevenções, aplique todas elas e garanta ao menos 1 de dano no total. Um ataque de 2 com redução de 2 causa 1. Um ataque de 1 com redução de 2 também causa 1. Não aumente um dano originalmente zero. O piso não se aplica a dano de poderes, dano próprio ou cura.

Reagir é opcional. O defensor pode guardar Fagulhas quando a redução não faria diferença. Uma reação com outro efeito mantém esse efeito se o jogador pagar seu custo e cumprir os requisitos da carta.

Veja o [teste de regressão e os times de mesa](registro_de_testes.md#combate-02).

**[HIPÓTESE]** A vantagem e desvantagem de tipos pode modificar o dano. Valores a comparar:
- Vantagem: +1 de dano.
- Desvantagem: -1 de dano.
- Desvantagem severa: multiplicador de 1,5x ou outro modificador claramente definido.

Esses valores não estão aprovados. Testar se modificadores fixos e multiplicadores funcionam com os diferentes valores de dano e vida, sem fazer o resultado depender demais do confronto de tipos.

**[EM ABERTO]** Quantidade e nomes dos tipos iniciais, matriz de vantagens, arredondamento, ordem dos modificadores, alvos e efeitos simultâneos.

## 9. Evolução

**[DECISÃO DO CRIADOR RELATADA]** Evoluir consome a ação principal/turno de combate. A ideia é que a evolução seja mais poderosa e tenha um custo estratégico real.

**[DIREÇÃO DO CRIADOR]** No turno em que evolui, o jogador ainda pode realizar a ação de item, como jogar equipamento, transplante ou consumível. A evolução não impede automaticamente toda interação de item.

**[HIPÓTESE]**
- A carta evoluída é colocada sobre a criatura correspondente.
- O dano já sofrido permanece, salvo se a carta disser explicitamente o contrário.
- Evoluções podem ampliar atributos e poderes, mas precisam de custo e restrições proporcionais.

**[EM ABERTO]** Requisitos de evolução, momento permitido, se pode evoluir no turno em que entra em campo, manutenção de itens e passivas, e se a evolução pode ser interrompida.

## 10. Itens

Três grupos funcionais:

### Equipamentos
Alteram atributos ou concedem habilidades enquanto estiverem equipados.

### Transplantes
Modificam partes ou estruturas da criatura, compensando fraquezas, alterando seu perfil ou criando uma nova estratégia. Exemplos: carapaça que reduz dano recebido; aura ou núcleo que faz a criatura receber mais Fagulhas por rodada; modificação que reduz custos de poderes; parte biônica que altera uma habilidade ou tipo.

Transplantes podem ser subcategoria de equipamento ou ter regras próprias. Em aberto.

### Consumíveis
Produzem efeito imediato e depois são descartados ou marcados como usados.

**[DIREÇÃO DO CRIADOR]** Os seis itens sorteados para cada jogador ficam disponíveis desde o início e cada item pode ser usado uma única vez.

**[EM ABERTO]** Se equipamentos e transplantes permanecem na criatura após o uso, se podem ser removidos/substituídos, quantos podem ficar em cada criatura e se um item pode ser usado no turno adversário.

## 11. Troca e recuo para o banco

**[DIREÇÃO DO CRIADOR]** O jogador pode retirar a criatura ativa e substituí-la por uma criatura do banco, mas essa troca deve ter custo em Fagulhas.

**[EM ABERTO]** Custo da troca; se consome a ação principal; janela para trocar; efeitos que impedem/encarecem a troca; se trocar pode provocar punição, dano ou benefício ao adversário. Escapar de um confronto desfavorável deve ter valor, mas não ser gratuito ou repetível sem consequência.

## 12. Derrota de criatura e substituição

**[DIREÇÃO DO CRIADOR]**
- Quando uma criatura ativa é derrotada, seu controlador escolhe uma criatura da própria mão para colocá-la em campo.
- A escolha na mão permite reagir ao estado da partida, em vez de simplesmente promover uma criatura do banco.

**[EM ABERTO]** Se a entrada é gratuita; se entra diretamente como ativa; se o banco permanece intacto; o que ocorre se não houver criatura na mão; se existem efeitos de derrota que alteram o procedimento.

## 13. Condições de vitória

Dois modos devem ser explorados como opções válidas.

### Modo básico — três derrotas
O jogador vence ao derrotar três criaturas adversárias (ou, alternativamente, o adversário perde após sofrer três derrotas). É o modo mais simples de ensinar e acompanhar.

### Modo avançado — dano ao jogador pelo valor da criatura
Cada criatura tem um valor de 1 a 10. Quando ela é derrotada, esse valor representa dano sofrido pelo jogador que a perdeu, como uma reserva de vida/estabilidade do treinador. O primeiro jogador a atingir ou ultrapassar um limite de dano perde.

**[EM ABERTO]** Vida/estabilidade inicial; como determinar o valor da criatura; se valor se relaciona à força/custo ou combinação de atributos. Não deve ser automaticamente determinado pela raridade. Definir como equilibrar criaturas de valor alto e grande resistência. A intenção atual é representar dano sofrido pelo próprio jogador.

## 14. Cartas especiais e exceções

Efeitos especiais podem permitir exceções às regras gerais, como usar mais de um poder na rodada mediante pagamento do custo combinado; usar mais de um feitiço; ativar passiva do banco; alterar custo de troca/evolução; prevenir, modificar ou aproveitar a derrota de uma criatura. Exceções devem estar escritas explicitamente nas cartas.

## 15. Escopo do primeiro protótipo

Testar um conjunto pequeno de cartas e poucas mecânicas ao mesmo tempo. Não é necessário fechar coleção, raridades, boosters, acabamento ou universo narrativo antes de provar que o ciclo de partida funciona.

Sugestão inicial: criaturas com funções variadas sem classes rígidas; banco com 3 espaços como hipótese; Fagulhas automáticas e acumuláveis; troca com custo; evolução consumindo a ação principal com ação de item disponível; equipamentos, transplantes e consumíveis; dois modos de vitória.

Tamanho e composição dos baralhos de protótipo ainda devem ser definidos após fechar o fluxo do turno.
