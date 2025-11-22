# AWS — Guia rápido para criar conta Free Tier e preparar ambiente (prático)

Este guia mostra, passo a passo, como criar uma conta AWS Free Tier e as configurações mínimas necessárias para rodar este projeto (build/push Docker, Terraform + ECS).

Importante: a AWS Free Tier exige cartão de crédito para verificação — você não será cobrado se permanecer dentro dos limites gratuitos, mas é recomendável acompanhar o uso.

---

## 1) Criar conta AWS (Free Tier)

1. Acesse: https://aws.amazon.com/free/ e clique em **Create a Free Account**.
2. Informe seu e-mail e senha e siga o fluxo de criação.
3. Insira dados de cobrança (cartão de crédito) — é usado apenas para verificação.
4. Verifique sua identidade via telefone (receberá código SMS/ligação).
5. Escolha o plano **Free Tier**.
6. Acesse o Console AWS (https://console.aws.amazon.com/) com o usuário root (email cadastrado).

Observação: após criar a conta, evite usar o usuário root para tarefas diárias. Crie usuários IAM com permissões apropriadas.

---

## 2) Tarefas de segurança iniciais (faça já)

- Ative MFA (autenticação multifator) para o usuário root.
- Crie um usuário IAM `admin-yourname` com acesso de console e grupo de administradores (apenas para administração inicial). Use este usuário no dia a dia e desative o uso do root.
- Habilite alertas de faturamento: Console -> Billing -> Billing preferences -> Enable billing alerts. Configure orçamento (Budget) para receber e-mail se gastar acima de X.

---

## 3) Criar usuário IAM para CI/CD (programmatic access)

Criaremos um usuário só para GitHub Actions/CI que terá permissões para ECR, ECS, e recursos de rede necessários para Terraform.

1. Console AWS -> IAM -> Users -> Create user
   - User name: `ci-deploy` (ou nome da sua equipe)
   - Access type: marque **Programmatic access** (gera Access Key ID e Secret Access Key)

2. Atribuir permissões (opção rápida):
   - Anexe as políticas gerenciadas:
     - `AmazonEC2ContainerRegistryFullAccess` (ou `AmazonEC2ContainerRegistryPowerUser`)
     - `AmazonECS_FullAccess`
     - `AmazonVPCFullAccess` (para criar redes/subnets/route tables)
     - `IAMReadOnlyAccess` (opcional)
   - Observação: essas políticas são amplas. Para produção, restrinja permissões por recurso e princípio do least-privilege.

3. Crie o usuário e copie **Access key ID** e **Secret access key** para uso no GitHub Secrets.

4. (Opcional) Crie um grupo `ci-deploy-group` e coloque o usuário lá para facilitar rotação de credenciais.

---

## 4) Preparar ECR (Docker registry) — opção AWS ECR (alternativa ao Docker Hub)

Se optar por usar AWS ECR (recomendado para integração com Terraform/AWS):

1. Faça login na AWS CLI localmente (ver próximo tópico) e crie um repositório ECR:

```bash
aws ecr create-repository --repository-name devops-unisatc-a3 --region us-east-1
```

2. Para fazer login Docker → ECR (use AWS CLI v2):

```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
```

3. Tag e push da imagem local:

```bash
docker tag seu-user/devops-a3:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/devops-unisatc-a3:latest
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/devops-unisatc-a3:latest
```

Use o `ACCOUNT_ID` da sua conta (veja em Account -> My Account no console AWS).

---

## 5) Instalar e configurar AWS CLI localmente

1. Instale AWS CLI v2: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
2. Configure credenciais (use o Access Key do usuário `ci-deploy` ou seu usuário):

```bash
aws configure
# insira Access Key ID
# insira Secret Access Key
# Default region name: us-east-1
# Default output format: json
```

3. Teste:

```bash
aws sts get-caller-identity
```

Deve retornar o `Account` e `UserId` ativos.

---

## 6) Adicionar Secrets no GitHub (recomendado)

No repositório GitHub: `Settings → Secrets and variables → Actions → New repository secret`.
Adicione os seguintes secrets:

- `AWS_ACCESS_KEY_ID` → Access Key ID do usuário `ci-deploy`
- `AWS_SECRET_ACCESS_KEY` → Secret Access Key do usuário `ci-deploy`
- `AWS_REGION` → ex: `us-east-1`
- `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` → se usar Docker Hub
- `DEPLOY_IMAGE` → imagem que será usada pelo Terraform (ex: `<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/devops-unisatc-a3:latest`)

Esses secrets serão usados pelos workflows já criados no repositório.

---

## 7) Preparar Terraform para usar AWS (dicas rápidas)

- No `infra/terraform/variables.tf` defina `region` e `image`.
- Para usar backend remoto (recomendado), crie um bucket S3 e uma tabela DynamoDB para lock:

```bash
aws s3api create-bucket --bucket devops-a3-terraform-state-<sufixo> --region us-east-1
aws dynamodb create-table --table-name devops-a3-tfstate-lock --attribute-definitions AttributeName=LockID,AttributeType=S --key-schema AttributeName=LockID,KeyType=HASH --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5
```

Em seguida configure `backend "s3" { bucket = "..." key = "terraform.tfstate" region = "us-east-1" dynamodb_table = "devops-a3-tfstate-lock" }` no seu `terraform` configuration (ou pergunte e eu posso gerar o `backend` pronto).

---

## 8) Testando o deploy (fluxo sugerido)

1. Configure os Secrets no GitHub (passo 6).
2. Faça push da branch `ci/scaffold` com os workflows e commits.
3. No GitHub Actions o workflow `build-and-push-image.yml` deve construir e enviar a imagem para ECR (ou Docker Hub).
4. Atualize `DEPLOY_IMAGE` com o caminho da imagem publicada.
5. Execute `terraform init` e `terraform plan -var "image=<DEPLOY_IMAGE>"` localmente para verificar.
6. Se tudo ok, rode `terraform apply -var "image=<DEPLOY_IMAGE>"` (ou aguarde o workflow `deploy-terraform.yml` executar).

---

## 9) Custos e monitoramento

- Verifique o painel Billing (Console → Billing) e crie um Budget para receber alerta por e-mail quando gastos ultrapassarem X.
- Free Tier tem limites (EC2, EBS, S3, Lambda, RDS) — garanta que o ambiente criado caiba nesses limites ou apague recursos quando não estiver usando.

---

## Precisa que eu gere os comandos Terraform / backend ou o arquivo `iam-policy` para o usuário CI?

Posso:
- Gerar um `backend` S3 + Dynamo configurado para o seu projeto (arquivos Terraform).
- Gerar um `policy.json` minimal para o usuário `ci-deploy` em vez de anexar policies gerenciadas.

Diga o que prefere e eu crio os arquivos no repositório. 
