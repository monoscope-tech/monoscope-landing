---
sourceHash: ebebf65e3adb8e8793435edb535eb682cd9daaa3
title: Solução de problemas de integração
ogTitle: Resolva a falta de logs, traces e métricas
---

{#Integration-Troubleshooting}
# Solução de problemas de integração

Comece pelo primeiro sinal que está faltando. Um teste bem-sucedido com a CLI prova que a CLI consegue enviar dados para o projeto selecionado. Ele não prova que a instrumentação ou o exportador da sua aplicação funcionam.

{#No-Events-in-Explorer}
## Nenhum evento no Explorer

1. Confirme que o Explorer está mostrando o projeto certo.
2. Selecione um intervalo de tempo recente e limpe os filtros de serviço, ambiente e consulta.
3. Envie uma requisição para a aplicação depois de reiniciá-la com a instrumentação ativada.
4. Verifique os erros do exportador do OpenTelemetry da aplicação.
5. Confirme que o processo da aplicação recebe a configuração do endpoint, do protocolo e da chave de API.

Um arquivo `.env` não é carregado sozinho em todos os runtimes. Exporte as variáveis antes de o processo iniciar ou carregue-as pelo mecanismo de configuração do framework. Atribuições no shell sem `export` não chegam aos processos filhos.

Não imprima a sua chave de API ao diagnosticar a configuração. Verifique apenas se ela está presente e a qual projeto pertence.

{#Match-the-Endpoint-to-the-Protocol}
## Combine o endpoint com o protocolo

Use um destes pares:

| Transporte | `OTEL_EXPORTER_OTLP_ENDPOINT` | `OTEL_EXPORTER_OTLP_PROTOCOL` |
|---|---|---|
| gRPC | `https://otel.monoscopehq.com` | `grpc` |
| HTTP com protobuf | `https://otel.monoscopehq.com` | `http/protobuf` |

Use o endpoint fornecido pelo seu projeto se ele for diferente destes padrões. O pacote do exportador precisa suportar o transporte selecionado.

Nos exportadores OTLP/HTTP padrão, o endpoint geral é uma URL base. O exportador acrescenta `/v1/traces`, `/v1/metrics` ou `/v1/logs`. Um endpoint específico de sinal, como `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, precisa da URL completa do sinal.

Não adicione `/v1/traces` a um endpoint gRPC. Veja a [configuração do exportador do OpenTelemetry](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/) para a ordem de precedência e as opções por sinal.

Se o exportador reportar falhas de conexão, verifique o DNS, o acesso às portas de saída e as configurações de proxy no ambiente de execução da aplicação.

{#Check-Authentication-and-Service-Identity}
## Verifique a autenticação e a identidade do serviço

O monoscope aceita a chave do projeto como atributo de recurso:

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_SERVICE_NAME="checkout-api"
```

Um header OTLP é outra opção:

```sh
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"
```

Mantenha os outros atributos de recurso no mesmo valor separado por vírgulas. Por exemplo:

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY,deployment.environment.name=staging,service.version=1.2.3"
```

Se o SDK usa configuração de recursos por código, confirme que ela preserva a chave de API e o nome do serviço. O suporte a variáveis de ambiente depende do SDK e do caminho de inicialização.

{#Traces-Arrive-but-Logs-or-Metrics-Do-Not}
## Os traces chegam, mas os logs ou as métricas não

Traces, logs e métricas usam providers e exportadores separados do OpenTelemetry. Apontar um exportador de traces para o monoscope não cria os outros sinais.

- Para logs da aplicação, configure a ponte ou o appender de logging e o exportador de logs.
- Para métricas, configure o meter provider, os instrumentos e um metric reader que exporte.
- Para métricas de hosts e containers, use uma [integração de infraestrutura](/docs/sdks/infrastructure/).

`console.log` e o stdout comum não viram logs OTLP automaticamente. O [guia de instrumentação JavaScript do OpenTelemetry](https://opentelemetry.io/docs/languages/js/instrumentation/) mostra a configuração separada de cada sinal.

{#Framework-Requests-Are-Missing}
## Faltam requisições do framework

Inicialize o OpenTelemetry antes de importar as bibliotecas que ele precisa instrumentar. No Node.js, carregue o ponto de entrada da instrumentação antes do Express, dos clientes HTTP e dos drivers de banco de dados. No Python, exporte as variáveis de ambiente antes de iniciar o `opentelemetry-instrument`.

Registre o middleware de framework ou o wrapper de rotas do monoscope como mostra o guia correspondente. Reinicie o processo depois de mudar a configuração de inicialização. Evite inicializar dois providers independentes para o mesmo sinal.

Se as requisições HTTP funcionam mas os jobs não aparecem, instrumente também o processo do worker. Um middleware HTTP não cobre um consumidor de fila separado.

{#Payloads-or-Identity-Are-Missing}
## Faltam payloads ou identidade

A captura de bodies é opcional (opt-in). A identidade do usuário e do tenant vem da sua camada de autenticação. Veja [Captura de dados e identidade](/docs/sdks/data-capture/) para a configuração e o procedimento de verificação.

Se um body estiver vazio, confirme que o SDK suporta o content type dele. Depois, verifique a ordem do parser de body no guia do framework. Um campo mascarado não pode ser recuperado da telemetria armazenada.

{#A-Trace-Stops-at-a-Service-Boundary}
## Um trace para na fronteira de um serviço

Confirme que o cliente de saída injeta o contexto de trace e que o serviço que recebe o extrai. Preserve os headers de propagação ao passar por proxies. Para filas, use a propagação de contexto da instrumentação de mensageria.

Não crie um novo span raiz para cada operação seguinte. Inicie spans filhos a partir da requisição ativa ou do contexto extraído da mensagem.

{#Short-Lived-Processes-Lose-Spans}
## Processos de curta duração perdem spans

Exportadores em lote mantêm a telemetria em buffer. Antes que uma CLI, um job ou um worker termine, aguarde a operação de flush ou de shutdown do provider. Mantenha o processo vivo até essa operação terminar.

Um evento gravado logo antes de uma saída forçada pode se perder. O shutdown não consegue fazer o flush de um processo encerrado sem chance de limpeza.

{#Separate-the-CLI-from-the-Application}
## Separe a CLI da aplicação

Com a [CLI instalada](/docs/ai/cli/install/), rode:

```sh
monoscope auth status
monoscope send-event -m "integration-check"
```

No Explorer, busque a mensagem entre aspas:

```kql
"integration-check"
```

Se o evento da CLI chegar, investigue a configuração e a instrumentação da aplicação. Se nenhum dos dois chegar, verifique a seleção do projeto, a chave e o caminho de rede de cada cliente.

Ao pedir suporte, inclua o runtime, as versões do SDK, o comando de inicialização, o erro do exportador (sem dados sensíveis) e o horário do teste. Envie esses detalhes para [hello@monoscope.tech](mailto:hello@monoscope.tech).
