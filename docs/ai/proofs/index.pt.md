---
sourceHash: a2625bc8d331130dc47603f19f79d23e897e9ea0
title: Provas para pull requests
ogTitle: Registre o comportamento do pull request na base e no head
---

{#Proofs-for-Pull-Requests}
# Provas para pull requests

Uma prova registra um comando, teste, requisição de API ou interação no navegador em duas versões fixadas do código. O monoscope roda a mesma preparação e a mesma demonstração na base do merge e no head do pull request, em máquinas virtuais separadas. O resultado mostra o comportamento antes e depois da mudança.

As provas fazem parte das [revisões de impacto em produção](/docs/ai/impact-reviews/). A telemetria de produção descreve o serviço que está em produção. Uma prova descreve o código exercitado no ambiente de revisão.

{#Request-a-Proof}
## Peça uma prova

Depois de conectar o GitHub App, o mapeamento de serviços e a rotina de revisão, comente no pull request:

```text
@monoscope prove it, show what happens when checkout times out twice
```

Você também pode usar `@monoscope test`. Diga qual comportamento exercitar e qual é o resultado esperado. Para uma mudança de UI, informe a página, a interação e o tamanho da tela.

As revisões automáticas podem gravar provas quando a mudança precisa de uma demonstração. Mudanças de documentação, de formatação e semelhantes normalmente precisam apenas do diff. Um pedido de prova explícito pede uma gravação ou uma afirmação não verificada com o motivo.

{#Interpret-the-Evidence}
## Interprete as evidências

| Resultado | Significado |
|---|---|
| **Matches** | O comportamento gravado sustenta a afirmação. |
| **Differs** | A gravação mostra um comportamento diferente do afirmado. |
| **Unverified** | A revisão não conseguiu comprovar a afirmação. Leia a explicação sobre o pré-requisito ausente ou a cobertura. |

Abra primeiro a gravação do head. Compare-a com a gravação da base do merge, os rótulos das versões e os códigos de saída. As provas no navegador também podem incluir capturas de tela e capítulos.

Uma base que falha e um head que passa podem demonstrar uma correção quando os dois rodam a mesma asserção relevante. Um comando que passa, sozinho, não prova o comportamento pretendido. Falhas de preparação e dependências ausentes deixam a afirmação não verificada.

A revisão pode reportar outro problema se a gravação expuser um comportamento quebrado fora da afirmação. Uma prova sustenta apenas o que ela exercita.

{#Add-a-Repository-Recipe}
## Adicione uma receita ao repositório

Crie `.monoscope/PROOF.md` no seu repositório. A revisão lê a receita da versão base. Faça o merge da receita antes de esperar que os próximos pull requests a usem.

Descreva:

1. As ferramentas, versões de dependências e fixtures de que a aplicação precisa.
2. Um comando de preparação que prepara e inicia a aplicação e depois retorna.
3. O comando ou a interação no navegador que demonstra o comportamento.
4. A asserção que distingue o comportamento antigo do comportamento pretendido.
5. O comportamento que este ambiente não consegue verificar.

Mantenha a preparação separada da gravação. Instalação de dependências, migrations e preparação de dados de exemplo ficam na preparação. A gravação precisa mostrar o resultado que quem revisa precisa avaliar.

{#Example-A-Nodejs-API}
### Exemplo: uma API em Node.js

Adapte esta receita aos scripts e ao endpoint de fixtures reais do seu repositório:

```markdown
# Proofs for this repository

Use Node.js 22 and the committed package-lock.json.
Use synthetic orders. No production credentials are required.

## Setup

Run `npm ci`, then `npm run build`.
Start `npm run start:proof` on port 3000 in the background.
Wait for `http://127.0.0.1:3000/health` to return 200.
The proof server seeds one order and a local payment-provider stub.

## Retry behavior

POST /proof/checkout with scenario `timeout-twice`.
Print the response and the provider stub's recorded calls.
Assert that all retries use the same idempotency key.
The same command must exercise both the base and head revisions.

## Limits

The stub verifies local retry behavior.
It cannot establish how the real payment provider handles a timeout.
```

Não adicione scripts só para seguir este exemplo. Use os pontos de entrada que a sua aplicação de fato oferece.

{#Browser-Proofs}
## Provas no navegador

Para uma mudança visual, informe na receita a URL local, o comando de preparação e os passos. Declare uma asserção observável, como um menu que permanece dentro da viewport.

As provas no navegador usam Playwright e Chromium quando o ambiente de revisão os oferece. Uma prova pode incluir um vídeo, até quatro capturas de tela recortadas e rótulos de capítulos. Capture a interação e o estado resultante. Uma captura de tela do código-fonte não demonstra o comportamento da UI.

{#Environment-and-Limits}
## Ambiente e limites

- Cada comparação usa versões base e head fixadas, em máquinas virtuais novas.
- As VMs de prova podem ler registries de pacotes suportados. Serviços externos arbitrários e credenciais de produção não estão disponíveis.
- Use stubs de serviços locais e fixtures sintéticas para dependências externas.
- A instalação de ferramentas precisa funcionar sem acesso root.
- Mantenha as demonstrações focadas. As revisões permitem no máximo três tentativas de prova.
- Uma preparação bem-sucedida pode virar uma receita salva para revisões futuras. Mudanças na receita da base invalidam preparações salvas incompatíveis.

Para um build lento, descreva o menor alvo real que exercita a mudança. Se as ferramentas necessárias ou o estado da aplicação não estiverem disponíveis, o resultado precisa explicar essa limitação.

{#If-a-Proof-Is-Unverified}
## Se uma prova não for verificada

Leia o motivo antes de alterar o pull request:

- **Preparação ausente:** adicione à receita um comando local repetível e fixtures.
- **Dependência externa:** use um stub local e diga o que esse stub não consegue provar.
- **Falha de build ou de execução:** reproduza a falha com o mesmo comando e as mesmas dependências fixadas.
- **Comportamento fora da gravação:** peça uma prova focada, com uma asserção direta.

Depois de corrigir a preparação, peça outra revisão ou use **Rerun review** na versão mais recente. Mantenha verificações de CI para o comportamento fora do cenário gravado.
