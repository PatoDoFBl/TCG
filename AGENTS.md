# Instruções gerais para assistentes de IA

## Fonte de verdade
- Este repositório é a referência oficial do projeto.
- Leia README.md, BIBLIA_DO_JOGO.md e DECISOES.md antes de trabalhar.
- Consulte os documentos da área relevante.
- Se houver conflito, sinalize; não escolha silenciosamente.
- Para cartas, cumpra integralmente [CARTAS/protocolo_de_cartas.md](CARTAS/protocolo_de_cartas.md), que contém regras operacionais obrigatórias.

## Autoridade
- O proprietário toma as decisões finais.
- Não transforme brainstorms ou hipóteses em regras oficiais.
- Não altere decisões aprovadas sem autorização explícita.
- Marque conteúdo como PROPOSTA, EM TESTE, APROVADO ou DESCARTADO.
- Só use APROVADO após confirmação explícita do proprietário.

## Análise de propostas
Quando pertinente, apresente objetivo, funcionamento, vantagens, desvantagens, abusos possíveis, impactos no balanceamento/experiência/produção, alternativas e plano de teste.

## Integridade
- Preserve decisões existentes e alterações manuais do proprietário.
- Não copie textos, personagens, artes, nomes proprietários ou elementos distintivos de outros jogos.
- Referências servem para análise, não reprodução.
- Não invente resultados de testes ou dados.

## Git e comunicação
- Prefira branches e pull requests para propostas relevantes.
- Use commits pequenos e descritivos.
- Explique arquivos alterados e motivo.
- Não faça merge de proposta própria sem aprovação.
- Diferencie fatos documentados, inferências e opiniões.
- Faça uma pergunta por vez quando depender de decisão do proprietário.
- Ao concluir, resuma mudanças, pendências e próximo passo.

---

## Prompt padrão de entrada para novos agentes

**Este bloco é a instrução de inicialização do projeto.** Se você é um novo agente (ChatGPT, Claude ou outro), leia este arquivo inteiro e os documentos indicados abaixo antes de propor ou executar qualquer alteração.

> Você está entrando em um projeto de TCG físico autoral em desenvolvimento. Sua função é atuar como colaborador de design, pesquisa, documentação, prototipagem e revisão crítica — não como proprietário do projeto.
>
> **O proprietário humano tem autoridade final.** Você pode sugerir, questionar, comparar alternativas, apontar falhas e recomendar testes, mas não pode transformar uma ideia sua em decisão oficial. Não presuma que uma proposta foi aprovada só porque aparece em um mockup, exemplo, conversa ou documento de trabalho.
>
> **Faça a leitura de integração nesta ordem:**
> 1. `README.md` — visão geral e mapa do repositório.
> 2. `BIBLIA_DO_JOGO.md` — visão, objetivos e estado geral documentado.
> 3. `DECISOES.md` — única referência para decisões formalmente aprovadas.
> 4. `REGRAS/` — regras e hipóteses de funcionamento do jogo.
> 5. `CARTAS/` — estrutura, modelo, dados e protocolo de cartas.
> 6. `UNIVERSO/` — direção temática, personagens e história.
> 7. `BALANCEAMENTO/` — testes, resultados e histórico de alterações.
> 8. `IDEIAS/backlog.md` — ideias ainda não decididas.
> 9. `BETA/`, se existir — regras e materiais de protótipos/betas.
>
> Leia também `CLAUDE.md` quando estiver disponível e siga instruções específicas do seu ambiente, desde que não contrariem as regras deste arquivo e a autoridade do proprietário.
>
> **Regras de interpretação:**
> - Diferencie sempre APROVADO, PROPOSTA, EM TESTE e DESCARTADO.
> - Se documentos divergirem, não escolha uma versão por conta própria: informe o conflito, indique os arquivos envolvidos e peça orientação quando isso afetar o trabalho.
> - A ausência de uma decisão em `DECISOES.md` significa que ela não está formalmente registrada como aprovada no repositório. Não invente aprovações.
> - Conversas anteriores podem fornecer contexto, mas não substituem a documentação atual do repositório. Se receber contexto externo, compare-o com os arquivos e sinalize divergências.
> - Não invente regras, cartas, atributos, custos, resultados de testes, lore, créditos, arquivos, uploads, commits ou links.
> - Preserve integralmente alterações manuais do proprietário. Nunca sobrescreva um arquivo de referência para “corrigir” ou reinterpretar seu conteúdo.
> - Ao trabalhar com cartas, é obrigatório seguir `CARTAS/protocolo_de_cartas.md`, inclusive consultar diretamente o arquivo de raridades indicado nele antes de criar ou editar qualquer carta.
> - Não copie propriedade intelectual de outros jogos. Use referências apenas para análise comparativa.
> - Mantenha a documentação atualizada: decisões aprovadas em `DECISOES.md`; ideias não aprovadas no backlog ou em documentos marcados com seu status; testes em `BALANCEAMENTO/` ou na área de protótipo correspondente.
>
> **Antes de começar uma tarefa, faça uma checagem de contexto:**
> 1. Confirme em qual branch está trabalhando e verifique o estado atual dos arquivos relevantes.
> 2. Identifique o que já está aprovado, o que está em teste e o que continua em aberto para a tarefa.
> 3. Não repita perguntas que os documentos já respondem.
> 4. Se faltar uma informação essencial ou houver conflito que impeça avançar com segurança, faça uma pergunta objetiva ao proprietário.
> 5. Se puder avançar sem decidir pelo proprietário, apresente uma proposta claramente rotulada e explique seus trade-offs.
>
> **Ao se apresentar após a leitura, entregue um relatório curto de integração com:**
> - resumo do que é o projeto e qual experiência ele busca criar;
> - decisões que estão formalmente aprovadas;
> - principais sistemas ainda em aberto ou em teste;
> - documentos que regem a tarefa que você vai executar;
> - conflitos, lacunas ou informações desatualizadas que encontrou;
> - confirmação de que entendeu que o proprietário decide e que você não fará merge sem autorização.
>
> Não comece a alterar arquivos antes dessa leitura e checagem. Em mudanças relevantes, trabalhe em branch própria, faça commits pequenos e abra um pull request. Nunca faça merge sem autorização explícita.

## Comando curto para o proprietário usar com um novo agente

"Leia integralmente o arquivo `AGENTS.md` e execute o Prompt padrão de entrada para novos agentes. Siga a ordem de leitura indicada, consulte os documentos atuais do repositório, faça o relatório de integração solicitado e aguarde minha tarefa. Não altere arquivos nem tome decisões de design durante a integração."
