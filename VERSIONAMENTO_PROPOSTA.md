# Versionamento de regras e protótipos

**Status: PROPOSTA — não aprovada como convenção definitiva.**

## Objetivo

Distinguir versões de documento, regra, teste e cartas sem implicar aprovação ou compatibilidade.

## Componentes versionados

- regras experimentais;
- banco de cartas;
- template visual;
- arte;
- lista de deck;
- modo de vitória;
- recurso;
- ficha de playtest;
- relatório de balanceamento;
- protótipo físico.

## Formato sugerido

Usar uma identificação legível:

- `regras-b0.2`;
- `cartas-c0.1`;
- `template-v0.3`;
- `prototipo-p0.4`.

Os prefixos não são aprovados como padrão final.

## Versões de documento

Cada documento deve informar:

- status;
- data;
- alterações;
- motivo;
- impacto;
- aprovação;
- próxima revisão.

Não alterar uma versão aprovada retroativamente sem rastrear a mudança.

## Versões compatíveis

Uma partida deve registrar as versões usadas:

- regras;
- cartas;
- recursos;
- decks;
- modo de vitória;
- template de impressão.

O registro permite repetir a sessão. Não assume que versões futuras são compatíveis.

## Mudança compatível

Uma mudança é compatível quando:

- regras anteriores continuam funcionando;
- cartas não mudam efeito;
- texto não muda significado;
- estado físico não muda;
- custo e vida não mudam;
- vitória não muda.

Caso contrário, registrar como alteração incompatível.

## Mudança incompatível

Uma mudança é incompatível quando:

- custo muda;
- vida muda;
- efeito muda;
- turno muda;
- vitória muda;
- recurso muda;
- deck muda;
- substituição muda;
- layout muda.

## Aprovação

Uma versão só é aprovada após confirmação explícita do proprietário.

Marcar a versão como:

- PROPOSTA;
- EM TESTE;
- APROVADO;
- DESCARTADO.

## Plano de teste

1. Fazer uma versão pequena de regras.
2. Registrar todos os componentes usados.
3. Repetir uma partida anterior com as regras alteradas.
4. Listar mudanças compatíveis e incompatíveis.
5. Não comparar resultados entre versões sem identificar diferenças.

## Critérios para revisão

- versão é identificável;
- alteração é rastreável;
- compatibilidade é observável;
- aprovação é explícita;
- uma versão antiga não é substituída silenciosamente.
