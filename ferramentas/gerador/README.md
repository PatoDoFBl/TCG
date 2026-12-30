# Interface do Gerador de Boosters

**Status: PROPOSTA TÉCNICA / EM TESTE.** Interface experimental para o gerador 8+1. Não fixa odds oficiais nem altera o catálogo.

## Editor visual

A aba **Cadastro de cartas** exibe a lista de cartas em ordem crescente do código de colecionador (edição e número sequencial), começando por 01/001; registros sem código numérico válido ficam ao final. A mesma ordem é preservada na exportação do catálogo e ao salvar no GitHub. A ficha completa permite cadastrar e editar cada carta: ID, nome, código/número de colecionador, edição, coleção, tipo, elemento, raridade, vida, ataque base, descrição, descrição visual, frase de ambientação, habilidades em JSON e imagem (URL/caminho ou arquivo local). A arte-base e as artes opcionais Full Art, Arte Alternativa e Arte Secreta podem ser cadastradas separadamente na mesma ficha. Arquivos locais são incorporados ao JSON como data URLs e, ao salvar no GitHub, enviados para `CARTAS/ARTES/` com referências individuais em `visual_variants`. O campo **Tratamento máximo da carta** define o nível mais alto permitido: a carta pode receber o nível escolhido ou qualquer nível inferior, nunca um superior. A hierarquia cumulativa é Sem tratamento → Foil → Full Art → Arte Alternativa → Arte Secreta. Reverse Holo permanece como opção experimental separada. A elegibilidade para booster continua sendo uma escolha independente. A aba **Configuração dos boosters** reúne importação/exportação de JSON, registro separado da Fagulha e pesos dos sete slots.

- Os pesos são relativos: não precisam somar 100; zero desativa uma opção.
- Raridade e tratamento são sorteados separadamente.
- O máximo de tratamento é armazenado em `booster.maximum_treatment`; a lista cumulativa permitida é derivada desse limite.
- A distribuição padrão de raridade crescente é uma configuração de protótipo, não uma aprovação de odds oficiais.
- O botão **Usar estes dados no gerador** carrega os registros na sessão atual para gerar ou simular.
- Os botões de exportação baixam catálogo, configuração e registro da Fagulha em JSON para guardar e reutilizar.
- O editor salva automaticamente o rascunho completo, incluindo imagens em alta resolução, no IndexedDB do navegador; o `localStorage` fica reservado para pequenas preferências e o token do GitHub. O editor migra automaticamente um rascunho antigo do `localStorage` para o IndexedDB sem apagar a cópia antiga. O rascunho não é sincronizado entre dispositivos ou navegadores; exporte os JSONs para manter cópia externa.
- É possível importar os três JSONs diretamente no editor, ajustar os dados visualmente e exportá-los novamente.

## Assistente de prompts de arte

- O painel fica na ficha de cada carta e oferece um prompt para a arte principal, sempre disponível, além de prompts para Alt Art e Arte Secreta quando permitidos pela raridade.
- Os prompts são instruções completas e prontas para colar em um gerador de imagens: pedem a criação de uma ilustração final (não apenas uma descrição/conceito), com composição vertical 2:3, direção de arte do TCG e restrições explícitas contra moldura, texto, logotipo e mockup de carta. São montados com nome e número da carta, tipo, elemento, descrição visual, frase de ambientação, nome/descrição do ataque base e poderes adicionais.
- Edite os textos livremente, use **Atualizar prompts com os dados da carta** para reconstruí-los a partir dos campos atuais e copie cada prompt para o gerador de imagens de sua preferência.
- Os textos são salvos em `art_prompts.main`, `art_prompts.alternate` e `art_prompts.secret`, junto com a carta. Para gerar Alt Art ou Arte Secreta, é obrigatório anexar a arte-base como imagem de referência no gerador de imagens: ambas são variações dessa mesma arte, preservando a identidade e os traços visuais do original, e não novos designs independentes. Sem a referência anexada, o gerador deve solicitá-la em vez de inventar a aparência. Os prompts são rascunhos de produção: não geram imagens, não aprovam artes e não alteram regras ou dados de jogo.
- A miniatura de cada carta na lista do editor e a prévia da arte na ficha sempre usam exclusivamente a arte-base (`image_url`/`asset`). Artes Full Art, Alt Art e Arte Secreta nunca substituem a miniatura principal. Se a carta ainda não tiver arte-base, a miniatura fica vazia em vez de mostrar uma variante.
- A disponibilidade segue obrigatoriamente a regra imutável **VIS-001**: Comum/Incomum até Foil; Rara até Full Art; Épica até Alt Art; Lendária até Arte Secreta. A interface oculta e desabilita os prompts de tratamentos acima do teto. Só uma ordem direta e explícita do proprietário pode alterar esses limites.

## Regras de integridade dos dados

- Cada carta precisa de ID e nome únicos.
- Para entrar em boosters, marque a carta como elegível e informe coleção e tratamento máximo. Cartas importadas sem metadados de tratamento permanecem desabilitadas até revisão manual.
- O catálogo exportado preserva campos adicionais como `visual_variants`, `art_prompts`, `visual_description`, `flavor_text`, `design_status` e `gameplay_status`; o editor não aprova automaticamente conteúdo de jogo.
- O cadastro mantém um rascunho local, mas também oferece conexão direta com a API do GitHub: carregue `CARTAS/cartas.json`, edite as cartas e use **Salvar catálogo no GitHub** para gravar o catálogo no branch selecionado.
- A integração envia a arte-base e cada arte especial local para `CARTAS/ARTES/` e grava referências no catálogo. A prévia do booster e a folha de impressão selecionam a arte correspondente ao tratamento sorteado, recorrendo à arte-base quando não houver uma variante cadastrada. Imagens já hospedadas por URL ou caminho são preservadas.
- Para gravar no GitHub, crie um token fine-grained com acesso restrito ao repositório `PatoDoFBl/TCG` e permissão **Contents: Read and write**. O painel do site mostra o passo a passo completo. O token é usado pelo navegador para chamar a API do GitHub; não o compartilhe e evite usar a ferramenta em computadores públicos.
- Antes de salvar, o editor compara o SHA do catálogo remoto com o SHA carregado. Se o arquivo mudou durante a edição, a gravação é bloqueada para evitar sobrescrever atualizações recentes.
- A integração grava no branch escolhido (padrão `main`) por commits da API do GitHub. Cada imagem nova/alterada é enviada antes do JSON; se o envio de uma imagem falhar, o catálogo JSON não é atualizado.
- O gerador exige oito cartas colecionáveis distintas para cada booster.
- No modo estrito, se faltar carta elegível para uma combinação sorteada, o booster falha com mensagem explícita; não troca raridade ou tratamento silenciosamente.
- A Fagulha é fornecida separadamente e ocupa o oitavo espaço garantido.
- Não use dados fictícios como se fossem cartas reais do catálogo.
- O cadastro sinaliza cartas marcadas como elegíveis que ainda não possuem arte-base cadastrada. O aviso não altera a elegibilidade nem bloqueia testes.
- Após a geração, o resultado identifica cartas sorteadas sem arte disponível para o tratamento selecionado. A impressão usa espaço reservado nesses casos; revise e associe a arte antes de produzir folhas físicas definitivas.

## Tiragens promocionais numeradas

- A ferramenta é separada dos boosters e aceita exclusivamente as cartas promocionais 01/001 (Founders Edition) e 01/002 (First Edition), quando estiverem cadastradas e tiverem arte disponível.
- As tiragens são fixas conforme PROMO-001: 01/001 recebe #0, #1, #2 e #3; 01/002 recebe #0 duas vezes e #1 a #10 uma vez cada.
- A ferramenta não permite alterar a edição, a quantidade ou a numeração, nem incluir outras cartas. Isso evita transformar a tiragem aprovada em um sistema genérico de promos.
- O registro fica no armazenamento local do navegador e pode ser exportado em JSON. Ele não altera CARTAS/cartas.json, não cria cópias no catálogo e não habilita cartas para boosters.
- A impressão aplica um selo visual e uma faixa de edição como camada sobre a arte original. A folha usa A4 retrato, cartas 63 × 88 mm e até nove exemplares por página. Faça uma prova em papel comum e confira margens e escala antes da impressão final.

## Banco de cartas no GitHub

O catálogo é `CARTAS/cartas.json`, um objeto JSON com metadados de catálogo e a lista `cards`. A interface lê e atualiza esse arquivo, preservando metadados de nível superior e campos existentes. Imagens novas ficam em `CARTAS/ARTES/` e são referenciadas por `asset` e `image_url`.

A integração é executada no navegador, diretamente contra a API do GitHub; não existe servidor intermediário. Use um token fine-grained de escopo mínimo, apenas para este repositório, com permissão Contents de leitura e escrita. O token salvo no navegador deve ser tratado como uma credencial: qualquer pessoa com acesso ao perfil do navegador pode reutilizá-lo. Para revogá-lo, faça isso nas configurações do GitHub.

## Abrir localmente

Na raiz do repositório, execute:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000/ferramentas/gerador/`.

## Importação por JSON

1. **Catálogo:** array ou objeto com `cards`. Cada carta precisa de `id`, `name`, `rarity` e metadados `booster`:
   ```json
   {
     "id": "ID-CARTA",
     "name": "Nome",
     "rarity": "Comum",
     "collector_number": "01/001",
     "booster": {
       "enabled": true,
       "collection": "colecao-01",
       "maximum_treatment": "foil",
       "treatments": ["none", "foil"]
     }
   }
   ```
2. **Configuração:** objeto com oito slots. Cada slot tem `rarityWeights` e `treatmentWeights`.
3. **Fagulha:** objeto separado com `id` e `name`; a raridade e os tratamentos dela são independentes das sete cartas colecionáveis.
4. **Artes:** arquivos de imagem cujo nome corresponda ao ID, número de colecionador ou nome da carta. Arte da Fagulha e dorso são selecionados separadamente.

## Funcionalidades

- Gerenciar cartas e probabilidades pelo editor visual.
- Exportar/importar dados JSON.
- Gerar lote de 1 a 500 boosters.
- Exibir cada booster e resumo agregado de raridades/tratamentos.
- Simular 1.000 boosters.
- Vincular imagens por nome de arquivo.
- Pré-visualizar folhas A4 com nove cartas de 63 × 88 mm em grade 3 × 3.
- Preparar páginas de frente e verso e abrir diálogo de impressão / salvar PDF.

## Limites conhecidos

- O editor não cria cartas oficiais nem define odds.
- A elegibilidade de tratamentos e prompts especiais segue a regra imutável **VIS-001**, registrada em `DECISOES.md` e detalhada em `CARTAS/protocolo_de_cartas.md`: Comum/Incomum até Foil; Rara até Full Art; Épica até Alt Art; Lendária até Arte Secreta. A interface oculta e bloqueia opções acima do teto; nenhuma ferramenta ou agente pode criar exceções. Só uma ordem direta e explícita do proprietário pode alterar a regra.
- O rascunho do editor fica somente no IndexedDB deste navegador; exporte os JSONs para backup. O espaço disponível depende do navegador e do dispositivo.
- A folha é um protótipo de imposição. Margens físicas, sangria, marcas de corte, perfil de cor e alinhamento duplex ainda exigem validação.
- O verso selecionado é repetido nas nove posições. Faça prova em papel comum antes de imprimir cartas finais.
- A interface ainda precisa de teste manual no navegador com catálogo real e impressora.

Na interface, configurações antigas de sete slots recebem um slot inicial padrão sem tratamento. Os pesos dos sete slots existentes são mantidos. A prova fixa inclui 01/012 e uma Fagulha na nona posição.

A chance experimental de substituir a Fagulha vale por lote e simulação, de 0% (padrão) a 100%. O sorteio é uniforme entre cartas-base elegíveis restantes da coleção. A prova de corte continua fixa. O controle não altera o arquivo de pesos.

Na distribuição inicial da interface, **Sortear só combinações disponíveis** ativa `availableOnly` na geração e na simulação. A seleção começa pelo último slot colecionável e mantém a ordem original na impressão. A cada slot, os pesos positivos são normalizados entre as raridades com cartas disponíveis e depois entre os tratamentos permitidos da raridade sorteada. As chances efetivas dependem do catálogo. Sem combinação válida a operação falha. O modo é desligado ao importar pesos ou aplicar o editor. A API continua estrita por padrão.
