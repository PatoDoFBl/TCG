# Auditoria e manutenção do repositório

**Status: documento operacional de manutenção.** Este arquivo registra problemas de organização e divergências encontradas durante a faxina técnica. Não é fonte de regras do jogo e não promove propostas a decisões.

## Princípios da faxina

- `DECISOES.md` é a fonte normativa para decisões formalmente aprovadas.
- Documentos de proposta, protótipo e playtest devem manter seus rótulos de status.
- Não apagar cartas, artes, histórico ou propostas apenas por parecerem antigos.
- Antes de remover um arquivo, verificar referências, uso por código, histórico e necessidade de preservação.
- Mudanças técnicas devem preservar o funcionamento do gerador e do editor.

## Correções de organização nesta rodada

- [x] Corrigir o README, que dizia que nenhuma regra havia sido aprovada apesar de NUM-001 e COM-001 já estarem registradas.
- [x] Corrigir referências duplicadas no índice do backlog.
- [x] Remover a referência repetida à composição do set no modelo de carta.
- [x] Corrigir o índice geral de regras para apontar às decisões e estruturas aprovadas.
- [x] Separar os testes de sintaxe da interface dos testes do motor de boosters, evitando executar a mesma suíte duas vezes em alterações sobrepostas.
- [x] Corrigir a descrição do estado dos playtests: há partidas realizadas, mas os resultados ainda precisam ser consolidados nos arquivos de teste.

## Divergências que exigem confirmação do proprietário

### Condição de vitória: três ou cinco derrotas

- `BIBLIA_DO_JOGO.md` registra três criaturas derrotadas como decisão do criador.
- `REGRAS/turnos_combate_estrutura.md` declara que a condição de vitória não foi aprovada.
- O registro de testes deve contemplar a comparação entre três e cinco derrotas; cinco foi indicado como parâmetro de próximos testes, não como regra oficial registrada.
- `DECISOES.md` não contém decisão específica de condição de vitória.

**Tratamento:** manter a divergência visível. Não alterar a condição oficial até confirmação e registro formal.

### Evolução: turno inteiro ou ação principal

- `BIBLIA_DO_JOGO.md` descreve evolução consumindo um turno inteiro e diz que a regra foi aprovada por votação.
- `BETA/regras_beta_0.1.md` descreve evolução como consumo da ação principal, permitindo uma ação de item.
- `DECISOES.md` não contém uma entrada específica para evolução.

**Tratamento:** não escolher uma interpretação. Confirmar o significado operacional e registrar a decisão aprovada quando o proprietário definir.

### Campo e reserva

- `REGRAS/turnos_combate_estrutura.md` aprova uma criatura ativa e uma zona de reserva, mas deixa o limite da reserva em aberto.
- Materiais de protótipo exploram tamanhos diferentes de banco.
- O limite numérico deve ser mantido como parâmetro de teste até existir decisão formal.

### Regras de Fagulhas e preparação

- Há documentos de proposta e beta com valores e hipóteses diferentes.
- O registro formal de decisões não contém ainda um conjunto completo de parâmetros de Fagulhas, deck, mão, compra e troca.
- Não copiar valores experimentais para a Bíblia como se fossem regras aprovadas.

## Redundâncias técnicas a revisar em rodada posterior

- Os validadores `validate-cards.js` e `validate-card-schema.js` têm verificações sobrepostas. O segundo realiza checagens estruturais próprias; não executa um validador JSON Schema genérico. Avaliar consolidação sem perder cobertura.
- O workflow de validação do schema e o workflow de validação dos dados são distintos, mas ambos leem `cartas.json`; manter separados enquanto tiverem responsabilidades diferentes.
- `REGRAS/combate_e_recursos.md` e `REGRAS/regras_gerais.md` são índices/resumos curtos. Revisar se continuam úteis após a documentação específica amadurecer.
- A documentação do gerador aparece em `BOOSTERS/README.md` e `ferramentas/gerador/README.md`; preservar a distinção entre contrato do motor e manual da interface, removendo apenas duplicação textual real.
- O arquivo `CARTAS/cartas.json` é o catálogo canônico; não criar uma segunda base de cartas paralela.

## Ativos e histórico de artes

- A Serpente Lunar foi reorganizada: os arquivos legados `serpente-lunar-01-003-original.png`, `serpente-lunar-01-003-preview.png` e `serpente-lunar-01-003.svg` foram removidos em uma PR específica.
- As artes atuais da carta permanecem em `CARTAS/ARTES/`; as referências do catálogo devem apontar apenas para esses arquivos atuais.
- `CARTAS/template_base.svg` é um modelo independente e não deve ser tratado como duplicata da arte final de uma carta.
- Documentos de proposta e beta devem ser preservados mesmo quando antigos, pois registram histórico e hipóteses do projeto.

### Template de carta

- `CARTAS/template_base.svg` ainda usa rótulos genéricos de “poder 1” e “poder 2”; não identifica visualmente o primeiro bloco como ataque base.
- O catálogo JSON é a fonte de dados atual, mas artes estáticas não são atualizadas automaticamente quando os dados mudam.

**Tratamento:** não sobrescrever a arte autoral nem redesenhar cartas durante a faxina. O fluxo de sincronização entre catálogo e arte final deve preservar a aprovação visual do proprietário.

## Próximas verificações técnicas

- [ ] Consolidar e testar os validadores de cartas sem enfraquecer as regras COM-001 e NUM-001.
- [ ] Verificar cobertura dos testes do editor: salvar ataque base com nome separado, custo zero e preservação de campos.
- [ ] Definir o fluxo de atualização do template SVG para que o nome do ataque base apareça acima da descrição e os dados impressos não fiquem defasados em relação ao catálogo.
- [ ] Fazer teste manual do gerador em navegador com catálogo real, incluindo carregamento/salvamento no GitHub.
- [ ] Verificar se o deploy do GitHub Pages acompanha a versão atual da branch principal.
- [ ] Revisar referências cruzadas e links depois de qualquer reorganização de pastas.
- [ ] Consolidar os registros das partidas já realizadas a partir das fontes originais.
