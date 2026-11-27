# BSL beta: sessão guiada (briefing)

Briefing da versão beta do Brazilian Syncopation Lab. Ponto de partida para as próximas sessões de trabalho.

## Regras de trabalho

- O ramo `main` é o site público: não alterar.
- Trabalhar no ramo `beta-sessao-guiada`. A Vercel gera um link de pré-visualização para ele.
- O autor não é desenvolvedor: guiar passo a passo. Mostrar o plano antes de escrever código e esperar aprovação.

## Problema

Hoje o app é um menu com 6 módulos (Fragment Practice, Random Generator, Traditional Patterns, Pattern Rotation, Hybrid Pattern, Creative Flow), muitas bases e estudos salvos. Quem abre não sabe por onde começar nem como retomar o trabalho do dia anterior.

## Princípio

A continuidade segue as unidades, não os estudos. O estudo gerado se usa e se joga fora.

## Unidades

Ataques nas 4 semicolcheias do tempo (1 = ataque).

| Unidade | Ataques | | Unidade | Ataques |
|---|---|---|---|---|
| A1 | 1101 | | B1 | 1010 |
| A2 | 0101 | | B2 | 1111 |
| A3 | 1001 | | B3 | 1011 |
| A4 | 1100 | | B4 | 1110 |
| A5 | 0100 | | B5 | 0111 |
| A6 | 0001 | | B6 | 0110 |
| | | | B7 | 1000 |
| | | | B8 | 0010 |
| | | | B9 | 0011 |
| Rest | 0000 | | | |

No código atual a pausa é `B10` (existe também `A7`, outra pausa idêntica).

## Estado inicial

- Já adquiridas: Rest, B7 (semínima), B1 (duas colcheias).
- Primeira unidade em foco: A1.

## Ordem de entrada

Provisória. Deve ficar numa lista única no código, fácil de mudar.

A1, B2, B4, B3, A4, A3, B8, A2, B6, B9, B5, A5, A6

## Quem decide

- O app propõe sempre a próxima unidade da lista. O aluno pode adiar, não escolher qualquer uma.
- O aluno escolhe a base e marca quando uma unidade está adquirida.
- O app escolhe a posição da unidade e as figuras em volta.

## Memória por unidade

- Estado: Nova / Em foco (máximo 2 ao mesmo tempo) / Adquirida.
- Posições já tocadas: 4 posições em dois compassos de 2/4.
- Bases usadas.
- Uma unidade adquirida pode ser reaberta.

## Fases de uma unidade em foco

1. **Fase 1 – Isolada** (usa o Fragment Practice). Só pausas em volta. Uma posição por vez, repetida por vários giros, depois troca. No máximo 2 posições por sessão. Primeiro ouvir, depois tocar com uma nota só.
2. **Fase 2 – Com as adquiridas** (usa o Random Generator). Em volta só unidades adquiridas. O app favorece as posições menos tocadas. Figuras no tempo (B7, B1) limitadas: no máximo uma a cada dois tempos, nunca duas seguidas (valor ajustável).
3. **Fase 3 – Outra base** (usa o Traditional Patterns). Mesma unidade sobre uma base ainda não usada.
4. **Fase 4 – Livre** (usa o Creative Flow). Pergunta e resposta ou improvisação sem partitura.

- O aluno vê "Fase 1, 2, 3, 4"; o nome do módulo pode não aparecer.
- Passagem de fase (provisório): o aluno toca "próxima fase"; o app sugere a passagem depois de alguns minutos.

## Critério de "adquirida"

Tocada sem ler em pelo menos 3 das 4 posições, em pelo menos 2 bases, com a fase 2 feita. O app mostra os contadores; quem decide é o aluno.

## Sessão tipo (cerca de 25 minutos)

3 min aquecimento com as adquiridas · 8 min unidade A · 8 min unidade B · 5 min fase livre.
No fim, uma linha de resumo. No dia seguinte o app retoma do ponto deixado.

## Laboratório

Os 6 módulos atuais continuam acessíveis numa aba separada "Laboratório", fora da sessão guiada.

## Salvamento

Estado salvo no navegador (localStorage), com botão para exportar e importar o progresso em arquivo JSON.

## Fora desta beta

Microtiming nas bases; análise de corpus para a ordem das unidades.

## Notas da leitura do código (27/11/2026)

- Site estático (HTML + JS, sem build). Lógica em `src/js/app.js` (funções globais), unidades em `assets/fragments/*.xml`, bases em `src/js/manifest.js` (`AUDIO_TRACKS`), padrões em `src/js/patterns.js`.
- Os arquivos `A1`–`B9` conferem com a tabela acima.
- "Base" = faixa de acompanhamento (Baião, Batucada, Frevo, Ijexá, Maracatu, Partido Alto, Samba, Samba Funk, Xote).
- O Creative Flow atual gera uma partitura híbrida; não tem modo sem partitura. A função `play()` já aceita `callResponse`, mas nenhum botão a usa.
- Nenhum padrão de `patterns.js` contém A4 ou A6.

## Decisões tomadas

- **Base** = faixa de acompanhamento (`AUDIO_TRACKS` em `manifest.js`). Confirmado.
- **"Tocada sem ler"**: botão esconde a partitura; no fim do giro o aluno toca "consegui"; só então a posição e a base contam para o critério. Fase 4 e escuta da Fase 1 em pergunta e resposta (app toca 2 compassos, deixa 2 em silêncio). Aprovado.
- **Idioma da sessão guiada**: italiano e inglês. Visitantes em português ou espanhol veem a sessão guiada em inglês; o Laboratório continua nos 4 idiomas.

- **Fase 3**: gerador da Fase 2 (unidade com as adquiridas em volta) sobre uma base ainda não usada. Um padrão tradicional aparece como opção só quando contém apenas unidades conhecidas. Aprovado.
- **Segunda unidade em foco**: B2 (a próxima da lista) é proposta quando a primeira chega à Fase 3. Até lá, o bloco B da sessão é mais tempo da unidade A ou estudo livre com as adquiridas. Valor configurável. Aprovado.

## Plano de implementação

1. Abas "Sessão guiada" / "Laboratório" em `app.html`. Laboratório = tela atual sem mudanças.
2. `src/js/curriculum.js`: unidades, ordem de entrada, estado inicial, parâmetros.
3. `src/js/progress.js` + tela "Meu progresso": memória por unidade, exportar/importar JSON.
4. `src/js/guided.js`: Fases 1 e 2.
5. Fases 3 e 4.
6. Sessão de 25 minutos: cronômetro, sugestão de passagem, resumo, retomada.

## Estado (27/11/2026)

Feito: passos 1 a 4 (abas, `curriculum.js`, `progress.js`, `guided.js` com Fases 1 e 2, tela "I miei progressi / My progress").

Escolhas feitas na implementação (a revisar com o uso):
- "Adiar" vale até o dia seguinte. Sem nenhuma unidade em foco, a proposta aparece mesmo adiada.
- "Fatto senza leggere / Done without reading" existe a partir da Fase 2 e só com a partitura escondida; conta uma vez por estudo. Sem base escolhida, conta a posição mas não a base.
- Fase 1: escolhe a posição menos tocada; "posição seguinte" no máximo 2 posições por dia por unidade. Ao recarregar a página, retoma a posição do dia.
- Fase 2: favorece a posição com menos "sem ler", depois a menos tocada. Em volta, Rest tem peso 1 e as outras adquiridas peso 2. B7/B1: nunca duas seguidas, contando o fim do giro com o começo (`onBeat` em `curriculum.js`).
- Unidade reaberta volta à Fase 2, com os contadores mantidos.
- A sessão guiada toca sem o pad harmônico do Laboratório e usa os mesmos controles internos de base e tempo.

Falta: Fases 3 e 4, sessão de 25 minutos com cronômetro, aquecimento, resumo final.
