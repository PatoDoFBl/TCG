# Protocolo obrigatório de criação e edição de cartas

**Status: instrução operacional obrigatória para todos os agentes de IA que contribuam com o projeto.**

## 1. Referência visual de raridades — regra inviolável
- Antes de criar, editar ou finalizar qualquer carta, abra e consulte diretamente `CARTAS/padrao_raridades.svg` na branch de trabalho atual.
- Use o desenho correspondente exatamente como está no arquivo: geometria, quantidade e posição das fissuras, proporções, contorno e versões miniatura.
- É proibido redesenhar, simplificar, estilizar, corrigir, reinterpretar ou substituir os símbolos por aproximações, emojis, texto ou símbolos inventados.
- É proibido editar, sobrescrever, renomear ou regenerar `CARTAS/padrao_raridades.svg`, salvo pedido explícito do proprietário.
- Se o arquivo não estiver acessível, se houver dúvida sobre qual versão é a atual ou se a aplicação fiel não for tecnicamente possível, interrompa a produção do símbolo e peça orientação ao proprietário. Nunca improvise.
- A raridade deve estar efetivamente visível na face da carta por meio do símbolo oficial. Escrever apenas o nome da raridade não cumpre o requisito.
- Não afirme que consultou ou usou o arquivo sem tê-lo aberto na tarefa corrente.

## 2. Limites de tratamento artístico por raridade — regra imutável
- Raridade e tratamento artístico são dimensões distintas, mas a raridade determina o teto máximo de tratamento visual permitido para cada carta.
- **Comum e Incomum:** até Foil.
- **Rara:** até Full Art.
- **Épica:** até Arte Alternativa (Alt Art).
- **Lendária:** até Arte Secreta.
- A hierarquia cumulativa é: Sem tratamento → Foil → Full Art → Arte Alternativa → Arte Secreta. Uma carta pode receber o tratamento correspondente ao seu teto ou qualquer nível inferior, nunca um superior.
- Esses limites são **imutáveis** e devem ser aplicados em todas as cartas atuais e futuras, no gerador, nos validadores, na configuração de boosters e na produção de artes. Só podem ser alterados mediante ordem direta e explícita do proprietário.
- Full Art, Alt Art e Arte Secreta são tratamentos visuais, não raridades adicionais.
- Uma variante cosmética mantém atributos, habilidades, custos, efeitos e legalidade competitiva idênticos à versão regular, salvo decisão explícita em contrário do proprietário.
- Não deduza raridade a partir do tratamento artístico.

## 3. Identificação e banco de dados
- O código de colecionador segue obrigatoriamente o formato **EE/CCC**.
- **EE** é o número da edição, sempre representado por dois dígitos.
- **CCC** é o número sequencial da carta dentro daquela edição, sempre representado por três dígitos.
- Exemplo: **01/003** identifica a carta **003** da edição **01**. O primeiro componente nunca é o número da carta.
- Armazene os componentes separadamente (número da edição e número da carta) além do código combinado, para evitar inversões e facilitar filtros/ordenação.
- Nas conversas, use prioritariamente o código da carta informado pelo proprietário (ex.: `01/003`); não force nomes internos longos.
- Preserve o código de edição/numeração exatamente como aprovado.
- Mantenha separados: código, número da edição, número da carta, nome, coleção, edição, raridade, tratamento artístico/variante, elemento/tipo, atributos, habilidades e status de aprovação.
- Não registre arte provisória como imagem final. Só adicione a imagem definitiva ao banco de dados depois da aprovação explícita do proprietário.
- O campo opcional `art_prompts` pode guardar prompts editáveis para arte principal, alternativa e secreta. Prompts são instruções de produção, não imagens, não definem elegibilidade por si só e nunca representam aprovação da arte.
- Não invente caminho de arquivo, status de upload, commit ou link. Verifique que o arquivo existe no repositório antes de marcar como armazenado.
- Não invente créditos de ilustrador, artista, estúdio ou autoria. Só inclua créditos fornecidos ou aprovados pelo proprietário.

## 4. Autoridade e estado das decisões
- O proprietário é a autoridade final. Sugestões de ChatGPT, Claude ou outros agentes não são decisões.
- Identifique claramente conteúdo como PROPOSTA, EM TESTE, APROVADO ou DESCARTADO.
- Nome, lore, elemento, raridade, atributos, custos, poderes e texto de carta são provisórios até aprovação explícita.
- Não transforme detalhes usados apenas para preencher um mockup em cânone ou regra do jogo.
- Não altere decisões aprovadas sem autorização explícita.

## 5. Elementos em Itens e Táticas
- Cartas dos tipos `item` e `tática` podem ser **neutras** (`element: null`) ou **elementais**, usando Arcano, Terra, Água, Ar ou Fogo.
- O elemento é definido individualmente pelo criador conforme o conceito e o efeito da carta; não é determinado automaticamente pelo tipo.
- O editor/gerador deve permitir selecionar `Neutro` ou um dos cinco elementos para Itens e Táticas.
- Cartas do tipo `criatura` continuam seguindo seu campo `element` normalmente.

## 6. Estrutura obrigatória de poderes para criaturas
- Toda carta do tipo `criatura` deve possuir exatamente um campo `base_attack` com nome próprio, dano e descrição.
- Na face da carta, exibir o nome do ataque base em destaque imediatamente acima de sua descrição; os campos devem permanecer separados e editáveis no cadastro.
- `base_attack.cost` deve ser sempre `0` e `base_attack.cost_resource` deve ser `null`; o ataque base nunca consome Fagulhas.
- O dano de `base_attack` deve coincidir com `stats.attack` para manter compatibilidade com o catálogo e ferramentas existentes.
- `abilities` pode conter no máximo um poder adicional para criaturas; ele pode ser passivo, ativo ou reativo. Poderes ativos/reativos podem ter custo explicitado.
- Cartas de `tática` e `item` não recebem `base_attack` por exigência desta regra.
- O editor deve impedir salvar criaturas sem ataque base ou com custo no ataque base.

## 7. Integridade visual e textual
- Preserve a disposição de elementos aprovada pelo proprietário.
- Não omita campos que o proprietário tenha exigido, especialmente o símbolo oficial de raridade.
- Confira legibilidade em tamanho físico de carta, contraste, margens seguras, sangria e consistência entre frente e verso quando aplicável.
- Não use imagens, marcas, personagens ou elementos distintivos de terceiros como se fossem originais do projeto.
- Não invente texto dentro da carta se ele não tiver sido definido; use texto provisório claramente identificado ou pergunte.

## 8. Git e revisão
- Trabalhe em branch de proposta; não altere a `main` diretamente.
- Faça commits pequenos e descritivos.
- Não faça merge nem feche PR sem autorização explícita do proprietário.
- Antes de editar um arquivo, busque a versão atual e preserve alterações manuais recentes do proprietário.
- Nunca sobrescreva mudanças feitas pelo proprietário para “corrigir” uma interpretação anterior do agente.
- Ao terminar, informe exatamente quais arquivos foram alterados, o que ficou pendente e o link verificável do PR/arquivo.
