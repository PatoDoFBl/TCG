# Gerador de boosters do TCG

**Status: PROPOSTA TÉCNICA / EM TESTE.** A composição de 7 cartas colecionáveis + 1 Fagulha foi escolhida pelo criador para o protótipo. Odds, distribuição comercial e tratamentos ainda não são probabilidades oficiais.

## Formato do protótipo

- **8 cartas por booster.**
- **7 cartas colecionáveis** sorteadas a partir do catálogo.
- **1 Fagulha garantida**, fora dos sete slots colecionáveis e fora do sorteio de raridade.
- Não permitir cartas colecionáveis duplicadas dentro do mesmo booster.
- As sete posições têm configurações independentes.
- Raridade-base e tratamento visual são sorteados separadamente.
- As probabilidades são parâmetros externos; o código não presume percentuais oficiais.

## Como o catálogo participa

O gerador consome dados de cartas existentes, mas não altera `CARTAS/cartas.json`. Para entrar no sorteio, cada carta deve possuir metadados de booster:

```json
{
  "id": "ID-UNICO",
  "name": "Nome da carta",
  "rarity": "Comum",
  "collector_number": "01/001",
  "booster": {
    "enabled": true,
    "collection": "colecao-01",
    "treatments": ["none", "foil"]
  }
}
```

- `enabled`: inclusão/exclusão explícita do booster.
- `collection`: identificador usado para filtrar uma coleção específica.
- `treatments`: acabamentos/variantes que a carta realmente possui e pode receber. Use `none` para a versão sem tratamento.
- A Fagulha garantida é fornecida separadamente como registro `sparkha`; não precisa entrar no catálogo de cartas colecionáveis.

Os metadados são um contrato técnico do gerador, não uma alteração aprovada no schema oficial de cartas.

## Configuração dos sete slots

Cada slot recebe pesos para raridade e, opcionalmente, pesos independentes para tratamento:

```js
const config = {
  slots: Array.from({ length: 7 }, () => ({
    rarityWeights: {
      // Preencher com as raridades e pesos aprovados para este slot.
    },
    treatmentWeights: {
      // Opcional; se omitido, somente "none" é usado.
    }
  }))
};
```

**Não há probabilidades definidas nesta etapa.** Cada slot precisa receber pesos de raridade antes de gerar boosters. Pesos são relativos e podem ser números inteiros ou decimais; o sistema normaliza pela soma. Não reutilize percentuais de documentos antigos sem aprovação específica.

Se `treatmentWeights` for omitido, o gerador usa apenas `none`. Para sortear tratamentos especiais, configure os pesos explicitamente e cadastre a elegibilidade da carta.

## Regras de integridade

1. O catálogo precisa ter IDs únicos.
2. Só entram cartas com `booster.enabled: true`.
3. O filtro de coleção, quando informado, é aplicado antes da seleção.
4. A raridade e o tratamento sorteados precisam ter ao menos uma carta elegível disponível.
5. Uma carta escolhida é removida das opções dos slots seguintes daquele booster.
6. Se um slot não tiver opções elegíveis, o gerador interrompe com erro explicativo. Não troca raridade ou tratamento silenciosamente e não entrega um booster incompleto como se estivesse completo.
7. Cada booster é independente; duplicatas podem aparecer entre boosters diferentes, inclusive dentro do mesmo lote.
8. A Fagulha é adicionada uma única vez ao resultado, garantida.

## Geração em lote

A interface consumidora pode oferecer um campo de quantidade e chamar `generateBoosters(options, quantidade)`. A resposta contém a lista completa de boosters, além dos totais de cartas colecionáveis e Fagulhas. Se algum booster falhar, a operação inteira falha explicitamente em vez de devolver um lote parcial como completo.

## Estado atual do catálogo

No catálogo consultado nesta branch, `CARTAS/cartas.json` contém somente um registro: Serpente Lunar. Portanto, ainda não é possível gerar um booster real com sete cartas distintas. O teste automatizado usa cartas fictícias exclusivamente como fixtures de teste; elas não são cartas do jogo. A Fagulha também ainda precisa de um registro de dados aprovado/definido para alimentar a geração real.

As artes enviadas na conversa não são automaticamente incorporadas ao catálogo ou ao repositório. A montagem gráfica final depende de cadastrar os arquivos de frente e o arquivo de dorso escolhido, com caminhos estáveis e metadados correspondentes.

## Imposição para impressão — primeira etapa

O módulo `scripts/print-sheet-layout.mjs` calcula a posição de oito cartas em A4 retrato:

- Carta original: **63 × 88 mm**.
- Rotação de 90° para impressão: **88 × 63 mm**.
- Grade: **2 colunas × 4 linhas**.
- Espaçamento inicial configurável: **2 mm**.
- A posição da grade é centralizada na folha.

Esta etapa calcula apenas a geometria. Ainda não monta artes, sangria, marcas de corte, verso alinhado ou PDF. Esses passos dependem de validar arquivos de frente/verso, margens reais da impressora e requisitos de corte. A rotação e a imposição precisam ser conferidas em prova física antes de uso em lote.

## Execução e testes

Requer Node.js 20 ou superior.

```bash
node --test scripts/booster-generator.test.mjs
```

O módulo exporta:
- `generateBooster(options)`: gera um booster completo.
- `generateBoosters(options, amount)`: gera um lote.
- `simulateBoosters(options, amount)`: simula lotes e agrega frequência por raridade, tratamento e carta.
- `createA4CardSheetLayout(options)`: calcula as posições para a folha A4.

## Pendências

- Definir e aprovar as probabilidades de cada um dos sete slots.
- Resolver a convenção oficial de tratamentos elegíveis: há documentos do projeto que descrevem cadeia cumulativa e outros que sugerem tratamentos independentes. O gerador exige elegibilidade explícita por carta e não impõe uma interpretação.
- Definir o registro oficial da Fagulha e sua distribuição entre as cinco raridades.
- Aprovar metadados de elegibilidade no catálogo/schema.
- Conectar a interface e o catálogo real.
- Implementar montagem de frente/verso, sangria, marcas de corte e exportação PDF.
- Validar alinhamento duplex, margens e corte em impressora real.

## Decisão preservada

Esta implementação não edita `DECISOES.md`, não altera dados das cartas e não transforma probabilidades de exemplo em configuração oficial.
