# Combate, dano e resolução

**Status: PROPOSTA — não aprovada como regra operacional.**

## Objetivo

Definir uma sequência de combate pequena o suficiente para testar cartas sem permitir dano oculto, efeitos fora de ordem ou respostas depois da resolução.

## Sequência mínima

1. atacante declara a criatura, alvo e ataque;
2. efeitos que impedem o ataque são resolvidos;
3. efeitos reativos são anunciados;
4. custos são pagos;
5. efeitos reativos são resolvidos em ordem pública;
6. dano final é calculado;
7. dano é aplicado;
8. efeitos de sobrevivência e derrota são resolvidos;
9. substituição ou fim do ataque ocorre conforme regras futuras.

Esta sequência não aprova ataque no primeiro turno, compra ou substituição.

## Declarar ataque

O jogador deve declarar:

- criatura atacante;
- alvo;
- poder ou ataque usado;
- custo;
- modificadores conhecidos;
- efeitos que serão pagos imediatamente.

Informação deve ser pública antes da reação.

## Dano

O dano pode ser:

- fixo;
- baseado em atributo;
- direto;
- progressivo;
- aplicado a várias criaturas;
- aplicado ao jogador.

O protótipo deve usar apenas dano direto fixo até fechar o sistema principal.

## Defesa

Opções a testar:

- vida reduz diretamente;
- defesa absorve dano e se recupera;
- escudo temporário;
- redução fixa;
- redirecionamento;
- cura.

Nenhuma opção é aprovada. Defesa fixa ou escudo temporário podem exigir marcadores físicos.

## Ordem dos modificadores

Uma ordem provisória poderia ser:

1. dano base;
2. vantagem ou desvantagem;
3. efeitos fixos;
4. redução ou escudo;
5. dano final.

O arredondamento e a existência de multiplicadores precisam ser definidos antes de usar vantagem de tipo.

## Sobrevivente

Uma criatura pode ativar efeito ao:

- sofrer dano;
- cair com vida baixa;
- perder vida pela primeira vez;
- ser derrotada;
- receber dano sem ser derrotada.

Essas condições não são aprovadas. A mesma condição não deve ativar duas vezes por único dano.

## Derrota

Antes de marcar uma criatura como derrotada:

- confirmar dano final;
- resolver efeitos reativos restantes;
- registrar passivas;
- entregar a criatura à zona apropriada;
- aplicar vitória ou substituição.

Uma derrota não deve ativar recuperação infinita.

## Respostas

Poderes reativos podem:

- reduzir dano;
- redirecionar dano;
- prevenir efeito;
- aumentar dano;
- impedir substituição;
- modificar a ordem.

Não podem resolver depois de dano aplicado, salvo efeito explícito em texto posterior.

## Abusos possíveis

- calcular dano duas vezes;
- curar depois da derrota;
- ativar passiva repetidamente;
- usar escudo depois da resposta;
- cancelar ataque que já gerou custo;
- aumentar dano em uma cadeia circular;
- arredondar vantagem de tipo de modo diferente em mesas.

## Plano de teste

1. Criar ataques com dano base fixo.
2. Comparar dano direto e escudo temporário.
3. Testar vantagem de tipo em valores 1 e 2.
4. Registrar o estado da criatura depois de dano.
5. Testar derrota com substituição.
6. Testar sobrevivente com uma ativação por dano.
7. Testar cadeia de duas respostas e verificar ordem.

## Critérios para revisão

- a sequência cabe em uma carta e em uma explicação curta;
- dano não muda após aplicação;
- respostas têm janela clara;
- sobreviver não gera loop;
- vitória não ocorre por ordem ambígua;
- efeitos futuros podem citar a mesma sequência.
