# TCG — projeto de jogo de cartas colecionáveis

Este repositório é a fonte oficial do TCG autoral em desenvolvimento.

## Acesso rápido

**[Abrir o Gerador de Boosters](https://patodofbl.github.io/TCG/ferramentas/gerador/)** — cadastre cartas, configure tiragens, gere boosters e prepare folhas para impressão experimental.

## Estado do projeto

O projeto está em desenvolvimento, com decisões oficiais já registradas e outras mecânicas ainda em proposta ou teste. A presença de uma ideia em documentos de trabalho não a torna regra oficial.

### Decisões formalmente aprovadas

- **NUM-001:** numeração de cartas no formato `EE/CCC`.
- **COM-001:** toda Criatura possui exatamente um ataque base gratuito; pode ter um segundo poder opcional.

Consulte [DECISOES.md](DECISOES.md), que é a referência normativa para decisões aprovadas.

## Comece por aqui

1. [Bíblia do Jogo](BIBLIA_DO_JOGO.md) — visão geral, contexto e questões de design.
2. [Registro de decisões](DECISOES.md) — decisões formalmente aprovadas.
3. [AGENTS.md](AGENTS.md) — protocolo de colaboração e integridade do projeto.
4. [Regras](REGRAS/README.md) — estrutura aprovada e propostas em avaliação.
5. [Cartas](CARTAS/protocolo_de_cartas.md) — protocolo obrigatório, modelo e banco de cartas.
6. [Universo](UNIVERSO/direcao_tematica.md) — direção temática e desenvolvimento narrativo.
7. [Balanceamento](BALANCEAMENTO/testes.md) — planejamento, testes e histórico.
8. [Backlog](IDEIAS/backlog.md) — ideias ainda não decididas.
9. [Beta](BETA/README.md) — documentos experimentais e materiais de playtest.

## Estrutura do repositório

- `BIBLIA_DO_JOGO.md`: visão geral e estado documentado do projeto.
- `DECISOES.md`: única referência para decisões formalmente aprovadas.
- `REGRAS/`: regras aprovadas, propostas e questões em aberto.
- `CARTAS/`: banco, schema, modelo, protocolo e artes.
- `UNIVERSO/`: identidade temática, personagens e história.
- `BALANCEAMENTO/`: planejamento, métricas e histórico de testes.
- `IDEIAS/`: backlog de propostas.
- `BETA/`: regras e materiais de protótipos.
- `BOOSTERS/`: documentação do gerador de boosters.
- `scripts/`: validadores, testes e lógica reutilizável.
- `ferramentas/gerador/`: interface web do gerador e editor de cartas.

## Ferramentas

- [Gerador de Boosters](https://patodofbl.github.io/TCG/ferramentas/gerador/) — interface web para cadastro, configuração, geração e impressão experimental.
- [Documentação do gerador](ferramentas/gerador/README.md) — funcionamento, limites e instruções.

O gerador não define cartas oficiais nem aprova probabilidades. Odds e parâmetros de produto dependem de decisão explícita do proprietário.

## Versionamento e planejamento

- [Versionamento de regras e protótipos](VERSIONAMENTO_PROPOSTA.md) — proposta de convenção.
- [Roadmap por gates](ROADMAP_PROPOSTA.md) — proposta de fases e critérios; não define prazos ou compromissos.

## Convenções de contribuição

- Identifique conteúdo como **PROPOSTA**, **EM TESTE**, **APROVADO** ou **DESCARTADO**.
- Somente o proprietário aprova regras, cartas, lore, balanceamento e decisões de produto.
- Preserve dados e artes existentes; não apague arquivos sem confirmar que são redundantes e não utilizados.
- Para mudanças relevantes, use branch e Pull Request, descrevendo arquivos alterados, validações e pendências.
