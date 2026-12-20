# Interface do Gerador de Boosters

**Status: PROPOSTA TÉCNICA / EM TESTE.** Interface experimental para o gerador 7+1. Não fixa odds oficiais nem altera o catálogo.

## Editor visual

A aba **Cadastro de cartas** oferece uma ficha completa para cadastrar e editar cada carta: ID, nome, código/número de colecionador, edição, coleção, tipo, elemento, raridade, vida, ataque base, descrição, habilidades em JSON e arte principal, além de imagens independentes para Full Art, Arte Alternativa e Arte Secreta. As artes carregadas localmente são incorporadas ao JSON como data URL. Cada versão fica em `visual_variants`; ao salvar no GitHub, cada imagem recebe seu próprio arquivo em `CARTAS/ARTES/`. O campo **Tratamento máximo da carta** define o nível mais alto permitido: a carta pode receber o nível escolhido ou qualquer nível inferior, nunca um superior. A hierarquia cumulativa é Sem tratamento → Foil → Full Art → Arte Alternativa → Arte Secreta. Reverse Holo permanece como opção experimental separada. A elegibilidade para booster continua sendo uma escolha independente. A aba **Configuração dos boosters** reúne importação/exportação de JSON, registro separado da Fagulha e pesos dos sete slots.

- Os pesos são relativos: não precisam somar 100; zero desativa uma opção.
- Raridade e tratamento são sorteados separadamente.
- O máximo de tratamento é armazenado em `booster.maximum_treatment`; a lista cumulativa permitida é derivada desse limite.
- A distribuição padrão de raridade crescente é uma configuração de protótipo, não uma aprovação de odds oficiais.
- O botão **Usar estes dados no gerador** carrega os registros na sessão atual para gerar ou simular.
- Os botões de exportação baixam catálogo, configuração e registro da Fagulha em JSON para guardar e reutilizar.
- O editor salva automaticamente um rascunho no armazenamento local do navegador e tenta recuperá-lo na próxima visita. Esse rascunho não é sincronizado entre dispositivos ou navegadores; exporte os JSONs para manter cópia externa.
- É possível importar os três JSONs diretamente no editor, ajustar os dados visualmente e exportá-los novamente.

## Regras de integridade dos dados

- Cada carta precisa de ID e nome únicos.
- Para entrar em boosters, marque a carta como elegível e informe coleção e tratamento máximo. Cartas importadas sem metadados de tratamento permanecem desabilitadas até revisão manual.
- O catálogo exportado preserva campos adicionais como `visual_variants`, `design_status` e `gameplay_status`; o editor não aprova automaticamente conteúdo de jogo.
- O cadastro mantém um rascunho local, mas também oferece conexão direta com a API do GitHub: carregue `CARTAS/cartas.json`, edite as cartas e use **Salvar catálogo no GitHub** para gravar o catálogo no branch selecionado.
- A integração envia imagens locais para `CARTAS/ARTES/` e grava referências no catálogo. Imagens já hospedadas por URL ou caminho são preservadas.
- Para gravar no GitHub, crie um token fine-grained com acesso restrito ao repositório `PatoDoFBl/TCG` e permissão **Contents: Read and write**. O painel do site mostra o passo a passo completo. O token é usado pelo navegador para chamar a API do GitHub; não o compartilhe e evite usar a ferramenta em computadores públicos.
- Antes de salvar, o editor compara o SHA do catálogo remoto com o SHA carregado. Se o arquivo mudou durante a edição, a gravação é bloqueada para evitar sobrescrever atualizações recentes.
- A integração grava no branch escolhido (padrão `main`) por commits da API do GitHub. Cada imagem nova/alterada é enviada antes do JSON; se o envio de uma imagem falhar, o catálogo JSON não é atualizado.
- O gerador exige sete cartas colecionáveis distintas para cada booster.
- Se faltar carta elegível para uma combinação sorteada, o booster falha com mensagem explícita; não troca raridade ou tratamento silenciosamente.
- A Fagulha é fornecida separadamente e ocupa o oitavo espaço garantido.
- Não use dados fictícios como se fossem cartas reais do catálogo.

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
2. **Configuração:** objeto com sete slots. Cada slot tem `rarityWeights` e `treatmentWeights`.
3. **Fagulha:** objeto separado com `id` e `name`; a raridade e os tratamentos dela são independentes das sete cartas colecionáveis.
4. **Artes:** arquivos de imagem cujo nome corresponda ao ID, número de colecionador ou nome da carta. Arte da Fagulha e dorso são selecionados separadamente.

## Funcionalidades

- Gerenciar cartas e probabilidades pelo editor visual.
- Exportar/importar dados JSON.
- Gerar lote de 1 a 500 boosters.
- Exibir cada booster e resumo agregado de raridades/tratamentos.
- Simular 1.000 boosters.
- Vincular imagens por nome de arquivo.
- Pré-visualizar folhas A4: 2 colunas × 4 linhas, cartas 63 × 88 mm giradas em 90° (caixas de 88 × 63 mm), espaçamento de 2 mm.
- Preparar páginas de frente e verso e abrir diálogo de impressão / salvar PDF.

## Limites conhecidos

- O editor não cria cartas oficiais nem define odds.
- O rascunho do editor fica somente no armazenamento local deste navegador; exporte os JSONs para backup.
- A folha é um protótipo de imposição. Margens físicas, sangria, marcas de corte, perfil de cor e alinhamento duplex ainda exigem validação.
- O verso selecionado é repetido nas oito posições. Faça prova em papel comum antes de imprimir cartas finais.
- A interface ainda precisa de teste manual no navegador com catálogo real e impressora.


### Artes por tratamento

A ficha de cada carta permite cadastrar uma arte principal e imagens independentes para **Full Art**, **Arte Alternativa** e **Arte Secreta**. O catálogo guarda essas versões em `visual_variants`, identificadas pelo campo `treatment`. Ao gerar boosters, a prévia procura primeiro a imagem correspondente ao tratamento sorteado e usa a arte principal como fallback. Ao salvar no GitHub, cada imagem é enviada separadamente para `CARTAS/ARTES/`.
