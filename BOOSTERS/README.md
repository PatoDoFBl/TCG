# Gerador de boosters do TCG

**Status: PROPOSTA TÉCNICA / EM TESTE.** O formato de 10 cartas foi escolhido para o protótipo do gerador nesta branch; probabilidades, distribuição comercial e acabamento ainda não foram aprovados.

## Formato do protótipo

- **10 cartas por booster**.
- **9 cartas colecionáveis** sorteadas a partir do catálogo.
- **1 Fagulha garantida**, fora dos nove slots colecionáveis e fora do sorteio de raridade.
- Não permitir cartas colecionáveis duplicadas dentro do mesmo booster.
- As nove posições têm configurações independentes.
- A raridade-base e o tratamento visual são sorteados separadamente.
- As probabilidades são parâmetros externos; o código não presume percentuais oficiais.

## Como o catálogo participa

O gerador consome os dados de cartas existentes, mas não altera `CARTAS/cartas.json`. Para entrar no sorteio, cada carta deve possuir metadados de booster:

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
- `treatments`: acabamentos/variantes que aquela carta realmente possui e pode receber. Use `none` para a versão sem tratamento.
- A Fagulha garantida é fornecida separadamente como registro `sparkha`; não precisa entrar no catálogo de cartas colecionáveis.

Os metadados acima são um contrato técnico do gerador, não uma alteração aprovada no schema oficial de cartas.

## Configuração dos nove slots

Cada slot recebe pesos para raridade e, opcionalmente, pesos independentes para tratamento:

```js
const config = {
  slots: Array.from({ length: 9 }, () => ({
    rarityWeights: {
      // Preencher com as raridades e pesos aprovados para este slot.
    },
    treatmentWeights: {
      // Opcional; se omitido, somente "none" é usado.
    }
  }))
};
```

**Não há probabilidades definidas nesta etapa.** Cada slot precisa receber pesos de raridade antes de gerar boosters. Pesos serão relativos e poderão ser números inteiros ou decimais; o sistema normaliza pela soma. Não use percentuais de documentos antigos sem uma aprovação específica.

Se `treatmentWeights` for omitido, o gerador usa apenas `none`. Para sortear tratamentos especiais, configure os pesos explicitamente e cadastre a elegibilidade da carta.

## Regras de integridade

1. O catálogo precisa ter IDs únicos.
2. Só entram cartas com `booster.enabled: true`.
3. O filtro de coleção, quando informado, é aplicado antes da seleção.
4. A raridade e o tratamento sorteados precisam ter ao menos uma carta elegível disponível.
5. Uma carta escolhida é removida das opções dos slots seguintes daquele booster.
6. Se um slot não tiver opções elegíveis, o gerador interrompe com erro explicativo. Não troca raridade ou tratamento silenciosamente e não entrega um booster incompleto como se estivesse completo.
7. Cada booster é independente; duplicatas podem aparecer entre boosters diferentes, inclusive dentro do mesmo lote.\n8. A geração em lote valida cada booster individualmente e interrompe com erro se algum deles não puder ser completado; não retorna o lote como se estivesse completo.
8. A Fagulha é adicionada uma única vez ao resultado, garantida.

## Geração em lote\n\nA interface consumidora pode oferecer um campo de quantidade e chamar `generateBoosters(options, quantidade)`. A resposta contém a lista completa de boosters, além dos totais de cartas colecionáveis e Fagulhas. Não há limite arbitrário embutido no núcleo; uma interface pode impor um limite de segurança configurável para evitar lotes excessivos.\n\n## Execução e testes

Requer Node.js 20 ou superior.

```bash
node --test scripts/booster-generator.test.mjs
```

O módulo exporta:
- `generateBooster(options)`: gera um booster completo.
- `simulateBoosters(options, amount)`: simula lotes e agrega frequência por raridade, tratamento e carta.

A função aceita uma fonte aleatória injetável para testes reproduzíveis.

## Pendências antes de conectar ao catálogo oficial

- Definir e aprovar as probabilidades de cada um dos nove slots.
- Resolver a convenção oficial de tratamentos elegíveis: há documentos do projeto que descrevem a cadeia cumulativa e outros que dizem que cada tratamento pode ser independente. O gerador exige elegibilidade explícita por carta e não impõe uma das interpretações.
- Definir a representação oficial da carta Fagulha e seu cadastro.
- Adicionar metadados de booster ao schema/catálogo somente após revisão.
- Definir se os boosters serão filtrados por coleção/edição, expansão ou produto.
- Calibrar odds com simulações de 1.000, 10.000 e lotes maiores, considerando a quantidade real de cartas por raridade.
- Validar custo de impressão, duplicatas entre pacotes e distribuição competitiva.

## Decisão preservada

Esta implementação não edita `DECISOES.md`, não altera dados das cartas e não transforma as probabilidades exemplificadas em regra oficial.
