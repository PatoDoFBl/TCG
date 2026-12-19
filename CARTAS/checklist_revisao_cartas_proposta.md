# Checklist de revisão de cartas

**Status: PROPOSTA — não aprova nenhuma carta ou campo.**

## Identificação

- [ ] nome definido;
- [ ] código EE/CCC correto;
- [ ] edition_number armazenado com dois dígitos;
- [ ] card_number armazenado com três dígitos;
- [ ] coletor número único;
- [ ] coleção registrada;
- [ ] edição registrada;

## Decisão

- [ ] nome tem status;
- [ ] tipo tem status;
- [ ] elemento tem status;
- [ ] raridade tem status;
- [ ] vida está aprovada ou em aberto;
- [ ] custo está aprovado ou em aberto;
- [ ] poderes estão aprovados ou provisórios;
- [ ] texto está aprovado ou provisório;
- [ ] nenhuma informação de mockup virou cânone.

## Raridade

- [ ] símbolo consultado diretamente em `CARTAS/padrao_raridades.svg`;
- [ ] símbolo corresponde à raridade;
- [ ] geometria não foi redesenhada;
- [ ] símbolo é visível na face;
- [ ] texto isolado não substitui o símbolo;
- [ ] variante não confunde raridade;
- [ ] tratamento não altera atributos.

## Arte

- [ ] arte pertence ao projeto;
- [ ] origem registrada;
- [ ] licença registrada;
- [ ] crédito registrado somente quando confirmado;
- [ ] hash registrado se a arte foi aprovada;
- [ ] preview corresponde ao arquivo principal;
- [ ] imagem não usa propriedade protegida;
- [ ] texto não fica sobre área sem contraste.

## Layout

- [ ] nome legível;
- [ ] vida legível;
- [ ] custo legível;
- [ ] poder 1 legível;
- [ ] poder 2 legível;
- [ ] raridade visível;
- [ ] tipo visível;
- [ ] código coletor visível;
- [ ] margens seguras;
- [ ] corte testado;

## Mecânica

- [ ] custo está separado de regras gerais;
- [ ] frequência está definida ou em aberto;
- [ ] timing está definido ou em aberto;
- [ ] alvo está definido;
- [ ] resolução está definida;
- [ ] efeitos não têm loop;
- [ ] limite está definido ou marcado como proposta;
- [ ] exceções estão escritas na carta.

## Banco

- [ ] `cartas.json` passou no validador;
- [ ] ativo referenciado existe;
- [ ] SVG tem viewBox;
- [ ] schema passou;
- [ ] status aprovado foi registrado em DECISOES.md;
- [ ] nenhuma arte provisória foi marcada como final.

## Aprovação

- [ ] criador revisou a arte;
- [ ] criador revisou o texto;
- [ ] criador revisou o tipo;
- [ ] criador revisou a raridade;
- [ ] criador aprovou alterações em DECISOES.md;
- [ ] não houve merge sem autorização.
