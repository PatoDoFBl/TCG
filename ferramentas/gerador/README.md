# Interface do Gerador de Boosters

**Status: PROPOSTA TÉCNICA / EM TESTE.** Interface experimental para o gerador 7+1. Não fixa odds oficiais nem altera o catálogo.

## Editor visual

A aba **Cadastro de cartas** oferece uma ficha completa para cadastrar e editar cada carta: ID, nome, código/número de colecionador, edição, coleção, tipo, elemento, raridade, vida, ataque base, descrição, habilidades em JSON e imagem (URL/caminho ou arquivo local). A arte carregada localmente é incorporada ao JSON exportado como data URL. A mesma ficha registra os tratamentos permitidos e um checkbox independente de elegibilidade para booster. A aba **Configuração dos boosters** reúne importação/exportação de JSON, registro da Fagulha e pesos dos sete slots.

- Os pesos são relativos: não precisam somar 100; zero desativa uma opção.
- Raridade e tratamento são sorteados separadamente.
- Os nomes dos tratamentos são livres e definidos no editor; devem corresponder exatamente aos valores cadastrados em cada carta. A interface não presume uma taxonomia oficial de acabamentos.
- Nenhuma probabilidade é pré-preenchida.
- O botão **Usar estes dados no gerador** carrega os registros na sessão atual para gerar ou simular.
- Os botões de exportação baixam catálogo, configuração e Fagulha em JSON para guardar e reutilizar.
- O editor salva automaticamente um rascunho no armazenamento local do navegador e tenta recuperá-lo na próxima visita. Esse rascunho não é sincronizado entre dispositivos ou navegadores; exporte os JSONs para manter cópia externa.
- É possível importar os três JSONs diretamente no editor, ajustar os dados visualmente e exportá-los novamente.

O editor também permite importar JSON para edição. Os campos da seção de dados de entrada continuam disponíveis como alternativa para carregar os arquivos diretamente no gerador. O campo de tratamentos alimenta `booster.treatments`; use os mesmos identificadores em todos os registros e na configuração dos slots.

## Regras de integridade dos dados

- Cada carta precisa de ID e nome únicos.
- Para entrar em boosters, marque a carta como elegível e informe coleção e tratamentos compatíveis. Cartas importadas sem `booster.treatments` permanecem desabilitadas e sem tratamentos presumidos até revisão manual.
- O catálogo exportado preserva campos adicionais já existentes, como `visual_variants`, `design_status` e `gameplay_status`; o editor não aprova automaticamente conteúdo de jogo.
- O cadastro é um rascunho local: exportar JSON não altera sozinho `CARTAS/cartas.json` no GitHub.
- O gerador exige cartas distintas para os sete slots de cada booster.
- Se faltar carta elegível para uma combinação sorteada, o booster falha com mensagem explícita; não troca raridade ou tratamento silenciosamente.
- A Fagulha é cadastrada separadamente e ocupa o oitavo espaço garantido.
- Não use dados fictícios como se fossem cartas reais do catálogo.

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
       "treatments": ["none", "foil"]
     }
   }
   ```
2. **Configuração:** objeto com sete slots. Cada slot tem `rarityWeights` e `treatmentWeights`.
3. **Fagulha:** objeto separado com `id` e `name`.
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
- A ferramenta ainda precisa de teste manual no navegador com catálogo real e impressora.
