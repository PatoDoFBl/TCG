# Interface do Gerador de Boosters

**Status: PROPOSTA TÉCNICA / EM TESTE.** Interface experimental para o gerador 7+1. Não fixa odds oficiais nem altera o catálogo.

## Abrir localmente

A interface usa módulos JavaScript do projeto. Na raiz do repositório, execute:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000/ferramentas/gerador/`.

Também pode ser publicada por um serviço estático que sirva a raiz do repositório. Nenhuma dependência externa ou instalação npm é necessária.

## Arquivos de entrada

1. **Catálogo JSON:** array ou objeto com `cards`. Cada carta deve ter `id`, `name`, `rarity` e metadados `booster`:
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
2. **Configuração:** objeto com sete slots. Cada slot tem `rarityWeights` e `treatmentWeights`. Os pesos devem ser definidos pelo proprietário; o aplicativo não sugere probabilidades.
3. **Fagulha:** objeto separado com `id` e `name`.
4. **Artes:** arquivos de imagem cujo nome corresponda ao ID, número de colecionador ou nome da carta. A arte da Fagulha e o dorso são selecionados separadamente.

O catálogo atual do jogo não contém metadados de elegibilidade para boosters e tem apenas uma carta cadastrada. Portanto, não é possível gerar boosters reais até o catálogo crescer e os dados auxiliares serem preparados. Não use dados fictícios de teste como cartas reais.

## Funcionalidades

- Carregar catálogo, configuração e registro da Fagulha.
- Gerar lote de 1 a 500 boosters.
- Exibir cada booster e resumo agregado de raridades/tratamentos.
- Simular 1.000 boosters.
- Vincular imagens por nome de arquivo.
- Pré-visualizar folhas A4: 2 colunas × 4 linhas, cartas 63 × 88 mm giradas em 90° (caixas de 88 × 63 mm), espaçamento de 2 mm.
- Preparar páginas de frente e verso e abrir diálogo de impressão / salvar PDF.

## Limites conhecidos

- A interface não cria cartas, não altera o JSON oficial e não define odds.
- A folha é um protótipo de imposição. Margens físicas, sangria, marcas de corte, perfil de cor e alinhamento duplex ainda exigem validação.
- O verso selecionado é repetido nas oito posições. Faça uma prova em papel comum e confira a opção de virada da impressora antes de imprimir cartas finais.
- O navegador pode redimensionar imagens ou aplicar margens se as opções de impressão não estiverem corretas. Use escala 100%, A4, margens zero e desative cabeçalhos/rodapés.
- A interface não é hospedada automaticamente pelo GitHub; pode ser executada localmente ou publicada em hospedagem estática.
