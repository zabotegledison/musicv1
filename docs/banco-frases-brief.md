# BSL – Banco de frases (like/dislike): brief de construção

Ponto de partida para as próximas sessões de trabalho.

## Regras de trabalho

- O ramo `main` é o site público: não alterar diretamente.
- Trabalhar no ramo `beta-banco-frases`. Depois de 1–2 semanas de uso, se tudo funcionar, juntar ao `main`.
- O autor (Gled) não é desenvolvedor: guiar passo a passo, mostrar o plano antes de escrever código.
- Uso previsto: só no computador (Mac com macOS Catalina, Chrome).

## Link fixo da beta

https://musicv1-git-beta-banco-frases-gledzabote.vercel.app/app.html

Usar **sempre este endereço**. Os votos guardados no navegador (IndexedDB) e a ligação com o arquivo JSON ficam presos ao endereço. Os links de cada deploy individual (com códigos aleatórios) são outros endereços e não veem esses dados. Quando a beta for juntada ao `main`, no site público será preciso ligar o arquivo JSON de novo (uma vez).

## Objetivo

O gerador aleatório às vezes cria frases muito boas, mas elas se perdem. Marcar as frases boas e ruins enquanto pratico, construir um banco de frases ao longo de algumas semanas e depois gerar estudos a partir dele.

## 1. Like / dislike por frase

- Frase = par fixo de compassos (1-2, 3-4, 5-6…) = 4 unidades, uma por tempo.
- Cada frase tem dois botões: like e dislike. Sem marcação = neutra. Clicar de novo no mesmo botão cancela.
- Um botão extra dá like no estudo inteiro (salva todos os pares, menos os que são só pausa).
- Dica na tela, critério do like: "eu tocaria isso num solo, nesta base".
- Sem base escolhida (só metrônomo) os botões ficam bloqueados, com o aviso "escolha uma base".
- Botões em Random, Hybrid, Creative Flow e nos dois modos novos. Fora de Fragment Practice, Traditional Patterns e Pattern Rotation.
- A opção "2 compassos de pausa depois de cada frase" não muda os pares: os votos vão sobre a sequência sem essas pausas.
- Se na prática muitas frases boas atravessarem a divisão dos pares, mudar depois para seleção de qualquer par seguido.

## 2. O que é guardado

- Cada frase avaliada: as unidades (por tempo), uma lista de votos por base (like / dislike / não testada), andamento e data de cada voto.
- A frase é identificada pelas suas 4 unidades (ex.: `A1 B1 Rest B7`): a mesma frase gerada em dias diferentes é um registro só.
- A pausa é sempre "Rest" (no código existem `A7` e `B10`, as duas pausas).
- A mesma frase pode receber votos em várias bases: cada base é acrescentada à lista.
- Dislike NÃO apaga a frase: só registra "não funciona nesta base".
- Apagar é uma ação separada (lixeira). O app pode sugerir apagar depois de dislike em 3 bases, mas nunca apaga sozinho.

## 3. Página "Minhas frases"

- Aba no app, na mesma página do gerador (precisa do motor de áudio para tocar).
- Lista com o mapa de bases de cada frase (like / dislike / não testada).
- Filtros por base e por voto.
- Botão para tocar a frase sobre qualquer base.
- Lixeira.

## 4. Novos modos de geração

- "Só salvas": monta estudos com as frases que têm like na base escolhida. Número de frases = duração do estudo ÷ 2 compassos.
- "Testar em outra base": propõe frases ainda não avaliadas na base escolhida. Frases com like em outra base aparecem mais (peso 3); frases só com dislike aparecem menos (peso 1). Valores ajustáveis.
- O modo Random atual continua igual.

## 5. Salvamento

- Como na Agenda do Docente: o app fica ligado a um arquivo JSON no computador e o regrava a cada voto. Na primeira vez escolho o arquivo; se o Chrome pedir de novo a permissão, é um clique.
- Reaproveitar o código de salvamento da Agenda (Gled envia antes do passo 2).
- Reserva: salvamento também no navegador (IndexedDB), caso a ligação com o arquivo falhe.
- Botão "Importar" que JUNTA os dados, nunca substitui.
- Chrome no Catalina: a última versão disponível (128, ao que consta) tem o necessário para o salvamento em arquivo, mas não recebe mais atualizações.

## 6. Depois de 3–4 semanas de dados (não fazer agora)

Modo "Inspirado nas salvas":
- Contar, nas frases com like, qual unidade segue qual. Tabela de encadeamentos 16×16 (A1–A6, B1–B9, Rest).
- Gerar frases novas escolhendo cada unidade seguinte segundo essas proporções.
- Controle único "fiel ↔ solto" que mistura a tabela com o aleatório. Começar com mistura alta, porque os dados serão poucos.
- Primeira versão: uma tabela só para todas as bases. Separar por base quando houver frases suficientes.
- Mostrar a tabela como mapa de cores, com opção de comparar: frases com like, frases com dislike, aleatório puro.

## Fora desta beta

- Sessão guiada com unidades em foco (abandonada; código guardado no ramo `arquivo-sessao-guiada`, antigo `beta-sessao-guiada`).
- Balanço/microtiming na reprodução.
- Sincronização online entre aparelhos.

## Plano

0. Limpeza (feito): `beta-sessao-guiada` renomeado para `arquivo-sessao-guiada` pelo Gled; `beta-banco-frases` criado; este brief.
1. (Feito) Like/dislike embaixo da partitura, votos no navegador. Novo `src/js/phrases.js`; mudanças pequenas em `app.html` e `app.js`.
2. Ligação com o arquivo JSON (código da Agenda) e "Importar" que junta. Novo `src/js/phrase-file.js`.
3. (Feito, antes do passo 2 a pedido do Gled) Aba "Minhas frases".
4. Modos "Só salvas" e "Testar em outra base".

Depois de cada passo, testar no link fixo da beta.

## Estado

Passo 1 feito (09/12/2026):
- Painel "Frases" embaixo da partitura em Random, Hybrid e Creative Flow; escondido nos outros modos e ao carregar um estudo salvo.
- "👍 Estudo inteiro" dá like só nas frases ainda sem voto nessa base: um 👎 já dado fica como está.
- Clicar de novo no voto ativo cancela esse último voto. Uma frase sem nenhum voto sai do banco.
- Ao lado de cada frase aparecem os votos já dados em outras bases.
- Banco em IndexedDB (`bsl-phrases` / `kv` / `bank`), acessível em `window.BSLPhrases`.
- Formato: `{ app:'BSL-phrases', version:1, phrases: { "A1 B1 Rest B7": { units, created, bases: { samba: [ { vote, bpm, date } ] } } } }`.

Passo 3 feito (09/12/2026), antes do passo 2:
- Abas "Gerador" / "Minhas frases" no topo do app (lembra a última aba).
- Filtros por base (Todas ou uma) e por voto (👍 padrão, 👎, todos). Com base escolhida: o voto atual nessa base; com "Todas": algum voto assim em qualquer base. Filtros lembrados no navegador.
- Mapa de bases por frase (sigla da base, 👍/👎, cinza = não testada; detalhe com BPM e data ao passar o mouse).
- "Tocar sobre" (base + andamento) com ▶ em cada frase: mostra a partitura da frase e toca em loop. Os 👍/👎 da linha votam na base de "Tocar sobre".
- Lixeira com confirmação; fica vermelha (sugestão) com 👎 em 3 bases ou mais.
- Ao voltar ao Gerador, o estudo gerado, a base e o andamento voltam como estavam.
- Ordem: voto mais recente primeiro.
