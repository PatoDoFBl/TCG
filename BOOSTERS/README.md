# Gerador de boosters do TCG

**Status: PROPOSTA TÉCNICA / EM TESTE.** A composição de 7 cartas colecionáveis + 1 Fagulha foi escolhida pelo criador para o protótipo. As distribuições e tratamentos exemplificados são configurações de teste, não odds comerciais oficiais.

## Formato do protótipo

- **8 cartas por booster.**
- **7 cartas colecionáveis** sorteadas a partir do catálogo.
- **1 Fagulha garantida**, fora dos sete slots colecionáveis e fora do sorteio de raridade.
- Não permitir cartas colecionáveis duplicadas dentro do mesmo booster.
- As sete posições têm configurações independentes.
- Raridade-base e tratamento visual são sorteados separadamente.
- As probabilidades são parâmetros externos; o código não presume percentuais oficiais.

## Como o catálogo participa

O gerador consome `CARTAS/cartas.json`, mas não altera o arquivo durante a geração. Para entrar no sorteio, cada carta deve possuir metadados de booster:

```json
{
  "id": "ID-UNICO",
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

- `enabled`: inclusão/exclusão explícita do booster.
- `collection`: identificador usado para filtrar uma coleção específica.
- `maximum_treatment`: acabamento mais alto que a carta pode receber.
- `treatments`: lista efetiva de acabamentos permitidos, derivada do máximo. Use `none` para a versão sem tratamento.
- A Fagulha garantida é fornecida separadamente como registro `sparkha`; não precisa entrar no catálogo de cartas colecionáveis.

Os metadados de booster são dados operacionais do gerador; não aprovam raridade, gameplay ou conteúdo de carta. As artes por tratamento são armazenadas separadamente em `visual_variants`, cada item com `treatment`, `asset` e/ou `image_url`; a carta continua sendo um único registro.

## Configuração dos sete slots

Cada slot recebe pesos para raridade e, opcionalmente, pesos independentes para tratamento. Os pesos são relativos e não precisam somar 100.

**Distribuição de raridade crescente — proposta de teste:**

| Espaço | Comum | Incomum | Rara | Épica | Lendária |
|---:|---:|---:|---:|---:|---:|
| 1–3 | 70% | 25% | 5% | 0% | 0% |
| 4–5 | 45% | 40% | 13% | 1,8% | 0,2% |
| 6 | 30% | 45% | 20% | 4% | 1% |
| 7 | 5% | 30% | 50% | 13% | 2% |

Esses pesos não estão aprovados como odds oficiais. A configuração só pode gerar um booster se cada raridade e tratamento sorteados tiverem cartas elegíveis suficientes, sem duplicação dentro do pacote.

**Tratamentos — proposta de teste:** espaços 1–5 usam `none`; espaço 6 usa 50% `none`, 25% `foil` e 25% `reverse-holo`; espaço 7 garante `foil` ou `reverse-holo` (50% cada). Reverse Holo permanece experimental e não faz parte da hierarquia cumulativa.

## Regras de integridade

1. O catálogo precisa ter IDs únicos.
2. Só entram cartas com `booster.enabled: true`.
3. O filtro de coleção, quando informado, é aplicado antes da seleção.
4. A raridade e o tratamento sorteados precisam ter ao menos uma carta elegível disponível.
5. Uma carta escolhida é removida das opções dos slots seguintes daquele booster.
6. Se um slot não tiver opções elegíveis, o gerador interrompe com erro explicativo. Não troca raridade ou tratamento silenciosamente e não entrega um booster incompleto como se estivesse completo.
7. Cada booster é independente; duplicatas podem aparecer entre boosters diferentes.
8. A Fagulha é adicionada uma única vez ao resultado, garantida.

## Geração em lote

A interface permite gerar de 1 a 500 boosters e simular 1.000. A resposta contém a lista completa de boosters e totais agregados. Se algum booster falhar, a operação informa o erro em vez de devolver um lote parcial como completo.

## Estado atual do catálogo

A branch desta proposta contém **15 registros**: **10 cartas elegíveis para boosters**, 2 registros incompletos/provisórios desabilitados e 3 novas cartas marcadas PROPOSTA e desabilitadas. As dez elegíveis têm atualmente tratamento máximo configurado como “Sem tratamento”, apenas como configuração inicial conservadora. Parte das raridades e numerações também permanece provisória.

Isso é suficiente em quantidade para selecionar sete cartas distintas em um booster simples, mas **não garante que todas as combinações de raridade dos pesos de teste sejam possíveis**: há apenas duas cartas marcadas como Rara e nenhuma Épica ou Lendária elegível. Portanto, a configuração de raridade crescente pode falhar em alguns sorteios. Não reduza nem altere os pesos silenciosamente para contornar isso.

A Fagulha ainda precisa ser cadastrada separadamente na configuração do gerador. Não foi inventada uma Fagulha oficial, raridade ou arte nesta proposta. As artes-base e as variantes Full Art, Arte Alternativa e Arte Secreta podem ser adicionadas no cadastro da própria carta. A prévia e a impressão usam a variante correspondente ao tratamento sorteado, com fallback para a arte-base.

## Imposição para impressão — primeira etapa

O módulo `scripts/print-sheet-layout.mjs` calcula a posição de oito cartas em A4 retrato:

- Carta original: **63 × 88 mm**.
- Rotação de 90° para impressão: **88 × 63 mm**.
- Grade: **2 colunas × 4 linhas**.
- Espaçamento inicial configurável: **2 mm**.
- A posição da grade é centralizada na folha.

Esta etapa calcula apenas a geometria. Ainda não monta artes, sangria, marcas de corte, verso alinhado ou PDF. A rotação e a imposição precisam ser conferidas em prova física antes de uso em lote.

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

- Definir e cadastrar a Fagulha separadamente, incluindo sua distribuição de raridade e arte.
- Revisar raridades e numerações provisórias do catálogo.
- Completar os dados de Cristal de Reparo e A Colecionadora.
- Revisar as três cartas PROPOSTA antes de eventual aprovação.
- Configurar odds compatíveis com o conjunto real de cartas elegíveis, sem transformar propostas em regras oficiais.
- Validar a interface manualmente no navegador com o catálogo real.
- Implementar/validar montagem de frente e verso, sangria, marcas de corte e PDF final.
- Validar alinhamento duplex, margens e corte em impressora real.

## Decisão preservada

Esta implementação não edita `DECISOES.md`, não altera regras oficiais e não transforma probabilidades de exemplo em configuração oficial.
