---
sourceHash: 382ae22409ae608b40b80fa48e140ed74ef0dce3
title: Armazenamento
ogTitle: Configure o seu próprio bucket S3 - monoscope
---

{#Storage-Your-Own-S3-Bucket}
# Armazenamento: o seu próprio bucket S3

Conecte o seu próprio bucket S3 ou compatível com S3, e o monoscope passa a usá-lo como banco de dados do seu projeto. Cada payload de requisição e resposta, log, span, métrica e session replay é gravado no seu bucket, e o monoscope o consulta de lá.

Os dados ficam armazenados como tabelas abertas do [Delta Lake](https://delta.io/), em arquivos Parquet. O bucket é seu: você controla o acesso, a criptografia e a retenção, e pode consultar os dados diretamente com DuckDB, Spark, Polars ou o seu próprio código.

Usar o seu próprio bucket é um plano pago de US$ 199/mês, no lugar do plano Cloud de US$ 29. Veja os [preços](/pricing/).

{#Why-Use-Your-Own-S3-Bucket}
## Por que usar o seu próprio bucket S3?

- **Soberania dos dados**: mantenha todos os dados dentro da sua própria infraestrutura
- **Conformidade**: atenda a requisitos de GDPR, HIPAA e residência de dados
- **Retenção ilimitada**: mantenha os dados pelo tempo que precisar, por exemplo para resolver uma disputa com um fornecedor meses depois
- **Formato aberto**: Delta Lake e Parquet, legíveis por qualquer ferramenta que os suporte. Sem etapa de exportação e sem lock-in
- **Construa em cima**: alimente trilhas de auditoria ou dashboards de atividade para os seus próprios clientes a partir dos mesmos dados
- **Otimização de custos**: use a sua infraestrutura de armazenamento existente ou o provedor de sua preferência

{#Supported-Providers}
## Provedores suportados

O monoscope funciona com o AWS S3 e com qualquer armazenamento de objetos compatível com S3:

- **AWS S3** (suporte nativo)
- **MinIO** (self-hosted)
- **DigitalOcean Spaces**
- **Cloudflare R2**
- **Backblaze B2**
- **Qualquer armazenamento compatível com S3**

{#Required-IAM-Permissions}
## Permissões de IAM necessárias

Crie uma política de IAM com as seguintes permissões para o seu bucket S3:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetObject",
        "s3:PutObject",
        "s3:CreateBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket-name",
        "arn:aws:s3:::your-bucket-name/*"
      ]
    }
  ]
}
```

Troque `your-bucket-name` pelo nome real do seu bucket.

{#Configuration-Fields}
## Campos de configuração

Abra **Settings** → **Storage** no seu projeto. Um editor do projeto pode configurar o armazenamento.

| Campo | Obrigatório | Descrição |
|-------|----------|-------------|
| Access Key ID | Sim | A sua access key da AWS/S3 |
| Secret Access Key | Sim | A sua secret key da AWS/S3 |
| Region | Sim | Região do S3 (por exemplo `us-east-1`, `eu-west-1`) |
| Bucket Name | Sim | Nome do seu bucket S3 |
| Custom Endpoint | Não | URL do endpoint para provedores compatíveis com S3 |

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>O campo <b>Custom Endpoint</b> só é necessário para provedores compatíveis com S3 que não são da AWS, como MinIO ou DigitalOcean Spaces.</p>
</div>
```

{#Setup-Guide-for-AWS-S3}
## Guia de configuração para o AWS S3

{#Step-1-Create-an-S3-Bucket}
### Passo 1: crie um bucket S3

1. Acesse o [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Clique em **Create bucket**
3. Informe um nome de bucket único
4. Selecione a região de sua preferência
5. Mantenha as outras configurações no padrão ou ajuste conforme necessário
6. Clique em **Create bucket**

{#Step-2-Create-an-IAM-User}
### Passo 2: crie um usuário de IAM

1. Acesse o [IAM Console](https://console.aws.amazon.com/iam/)
2. Clique em **Users** → **Create user**
3. Informe um nome de usuário (por exemplo `monoscope-s3-user`)
4. Clique em **Next**
5. Selecione **Attach policies directly**
6. Clique em **Create policy** e cole a política JSON acima
7. Anexe a política ao usuário
8. Clique em **Create user**

{#Step-3-Generate-Access-Keys}
### Passo 3: gere as access keys

1. Selecione o usuário que você acabou de criar
2. Acesse a aba **Security credentials**
3. Clique em **Create access key**
4. Selecione **Third-party service**
5. Copie o **Access Key ID** e a **Secret Access Key**

```=html
<div class="callout">
  <i class="fa-solid fa-circle-exclamation"></i>
  <p><b>Importante:</b> guarde a sua secret access key em um lugar seguro. Você não vai conseguir vê-la de novo depois deste passo.</p>
</div>
```

{#Step-4-Configure-in-Monoscope}
### Passo 4: configure no monoscope

1. Acesse o seu projeto no monoscope
2. Abra **Settings** → **Storage**
3. Informe as suas credenciais:
   - Access Key ID
   - Secret Access Key
   - Region (por exemplo `us-east-1`)
   - Bucket Name
4. Clique em **Validate & Save**

O monoscope verifica se consegue acessar o bucket antes de salvar a configuração. Se a verificação passar, a página mostra **Connected**.

{#Setup-for-Other-Providers}
## Configuração para outros provedores

{#MinIO}
### MinIO

No MinIO, use o campo **Custom Endpoint**:

- **Endpoint**: a URL do seu servidor MinIO (por exemplo `https://minio.example.com`)
- **Region**: normalmente `us-east-1` (ou conforme configurado)
- **Access Key / Secret Key**: as suas credenciais do MinIO

{#DigitalOcean-Spaces}
### DigitalOcean Spaces

- **Endpoint**: `https://<region>.digitaloceanspaces.com` (por exemplo `https://nyc3.digitaloceanspaces.com`)
- **Region**: a região do seu Spaces (por exemplo `nyc3`)
- **Access Key / Secret Key**: gere nas configurações de API da DigitalOcean

{#Cloudflare-R2}
### Cloudflare R2

- **Endpoint**: `https://<account-id>.r2.cloudflarestorage.com`
- **Region**: `auto`
- **Access Key / Secret Key**: gere tokens de API do R2 no dashboard da Cloudflare

{#Data-Storage-Format}
## Formato de armazenamento dos dados

Logs, spans e requisições de API (incluindo os payloads de requisição e resposta) são gravados na tabela Delta `otel_logs_and_spans`. As métricas são gravadas em `otel_metrics`. As duas tabelas são particionadas por `project_id` e `date`:

```text
s3://your-bucket/timefusion/otel_logs_and_spans/project_id=<project-id>/date=2026-09-27/*.parquet
s3://your-bucket/timefusion/otel_metrics/project_id=<project-id>/date=2026-09-27/*.parquet
```

Os session replays ficam no mesmo bucket como arquivos JSON (`{session-id}.json`), cada um com um array de eventos do [rrweb](https://github.com/rrweb-io/rrweb).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Sempre filtre por <code>project_id</code> e <code>date</code>. Elas são as colunas de partição, então filtrar por elas permite que a consulta pule todos os arquivos fora desse intervalo.</p>
</div>
```

{#Query-Your-Data-With-DuckDB}
## Consulte os seus dados com o DuckDB

Como as tabelas são Delta Lake padrão, a extensão `delta` do [DuckDB](https://duckdb.org/) as lê com as configurações padrão. Rode `duckdb` e carregue as suas credenciais da AWS:

```sql
INSTALL delta;
LOAD delta;
CREATE SECRET (TYPE s3, PROVIDER credential_chain);
```

Conte os erros de servidor por rota nos últimos 7 dias:

```sql
SELECT attributes___http___route AS route,
       count(*) AS errors
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date >= current_date - 7
  AND attributes___http___response___status_code >= 500
GROUP BY route
ORDER BY errors DESC;
```

Liste todas as chamadas que o seu serviço fez à API de um fornecedor em um determinado dia, com o código de status que ele retornou. Esse é o registro de que você precisa quando um fornecedor confirmou uma requisição, mas nunca agiu sobre ela:

```sql
SELECT timestamp,
       attributes___http___request___method AS method,
       attributes___url___full AS url,
       attributes___http___response___status_code AS status
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date = DATE '2026-09-27'
  AND attributes___server___address = 'api.supplier.com'
ORDER BY timestamp;
```

As mesmas tabelas funcionam com qualquer leitor de Delta Lake, como Spark, Polars, `delta-rs` para Python e Rust, ou Trino.

{#Connection-Status}
## Status da conexão

O status no topo da página **Storage** mostra:

- **Connected**: o bucket está acessível e pronto para uso
- **Not connected**: verifique as suas credenciais ou as permissões do bucket

{#Removing-S3-Configuration}
## Removendo a configuração do S3

Para voltar ao armazenamento padrão do monoscope:

1. Abra **Settings** → **Storage**
2. Clique em **Remove bucket**
3. Confirme a remoção

Os dados que já estão no seu bucket S3 continuam intactos, mas o monoscope para de gravar dados novos nele.
