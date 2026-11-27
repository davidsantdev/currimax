# Como adicionar os estudos da equipe à IA

> Este arquivo começa com `_`, então **não** é enviado para a IA — é só um guia para a equipe.

Todo arquivo `.md` desta pasta (exceto os que começam com `_`) é lido em ordem alfabética e entra no
"cérebro" da IA em todas as análises e reconstruções. Ou seja: **o que estiver escrito aqui vira critério**.

## Como escrever

- **Regras objetivas** funcionam melhor que texto corrido. Ex.: "Bullets com número têm prioridade sobre bullets sem número."
- **Evidência + regra**: "Em 70% dos currículos aprovados no estudo X, o título profissional estava na primeira linha → sempre colocar o título logo abaixo do nome."
- **Exemplos antes → depois** ensinam muito: inclua casos reais (anonimizados) que a equipe coletou.
- **Separe por tema**: um arquivo por estudo ou assunto (ex.: `06-estudo-recrutadores-tecnologia.md`, `07-vagas-varejo-2026.md`).
- **Sem dados pessoais** de candidatos reais.

## A rubrica (score)

O arquivo `02-rubrica-de-avaliacao.md` define as 6 dimensões, os pesos e os critérios.

- Cada linha que começa com `- ` dentro de uma seção `### Nome (chave)` conta como **um critério** — o site mostra esse total automaticamente ("48 critérios").
- As chaves das dimensões (`impacto`, `palavras_chave`, `ats`, `clareza`, `estrutura`, `posicionamento`) e os pesos usados no cálculo do score ficam no código em `src/lib/ai/meta.ts`. Se mudar os pesos aqui, mude lá também.

## Testando as mudanças

1. Edite ou crie os arquivos `.md`.
2. Rode `npm run test:ai` (ou `npm run test:ai -- caminho/do/curriculo.pdf`) para ver o diagnóstico e a reconstrução no terminal.
3. Compare o resultado antes e depois da mudança. Ajuste e repita.

Em desenvolvimento, as mudanças valem na hora. Em produção, valem a partir do próximo deploy.

## Tamanho

Não há limite rígido, mas textos muito longos encarecem cada análise. Um bom alvo é manter a base inteira
abaixo de ~30 mil palavras. O sistema usa cache de prompt, então o custo extra da base é pequeno quando há
várias análises seguidas.
