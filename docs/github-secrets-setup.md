# Guia Prático: Criar usuário IAM + GitHub Secrets

**Objetivo:** criar usuário `ci-deploy` na AWS com chaves de acesso, copiar as chaves e adicionar como Secrets no GitHub para os workflows acessarem.

---

## Parte 1: Criar usuário IAM no AWS Console

### Passo 1.1 — Acessar IAM
1. Faça login na AWS Console: https://console.aws.amazon.com/
2. Na barra de busca no topo, procure por "IAM" e clique em "IAM".
3. Na esquerda, clique em **Users** (ou **Usuários** se em português).

### Passo 1.2 — Criar novo usuário
1. Clique em **Create user** (ou **Criar usuário**).
2. Em "User name", digite: `ci-deploy`
3. Em "Select AWS access type", marque:
   - ☑️ **Programmatic access** (gera Access Key ID + Secret Access Key, usados por CI/CD)
   - Deixe desabilitada "AWS Management Console access" (não precisamos de acesso via console)
4. Clique em **Next: Permissions** (ou **Próximo: Permissões**).

### Passo 1.3 — Atribuir permissões
1. Escolha **Attach existing policies directly** (ou **Anexar políticas existentes diretamente**).
2. Na caixa de busca, procure e marque estas políticas:
   - ☑️ `AmazonEC2ContainerRegistryFullAccess` (para ECR)
   - ☑️ `AmazonECS_FullAccess` (para ECS)
   - ☑️ `AmazonVPCFullAccess` (para redes)
3. Clique em **Next: Tags** (ou **Próximo: Tags**).

### Passo 1.4 — Adicionar tags (opcional)
- Pode deixar em branco ou adicionar uma tag como:
  - Key: `Purpose`
  - Value: `CI-CD`
- Clique em **Next: Review** (ou **Próximo: Revisão**).

### Passo 1.5 — Revisar e criar
1. Revise os dados (usuário: `ci-deploy`, políticas anexadas, etc).
2. Clique em **Create user** (ou **Criar usuário**).

---

## Parte 2: Copiar as chaves de acesso

⚠️ **IMPORTANTE:** As chaves só aparecem UMA VEZ. Salve-as num local seguro (anotador de senha, arquivo local criptografado, etc). Não compartilhe com ninguém.

### Passo 2.1 — Obter as chaves
Após criar o usuário, você verá uma página com:
- **Access key ID** (começa com `AKIA...`)
- **Secret access key** (string longa aleatória)

Também aparecerá um botão **Download .csv** — recomendado clicar para fazer backup num arquivo local.

### Passo 2.2 — Copiar manualmente
1. Selecione e copie o **Access key ID** (Ctrl+C).
2. Guarde num local seguro temporariamente.
3. Selecione e copie o **Secret access key** (Ctrl+C).
4. Guarde também.

**Nunca cole essas chaves em e-mails, Slack, ou comentários públicos.**

---

## Parte 3: Adicionar Secrets no GitHub

### Passo 3.1 — Acessar Settings do repositório
1. Acesse seu repositório no GitHub: `https://github.com/seu-usuario/devops-unisatc-a3`
2. Clique na aba **Settings** (engrenagem, no topo direito).
3. Na esquerda, procure por **Secrets and variables** e expanda → clique em **Actions**.

### Passo 3.2 — Criar Secret 1: AWS_ACCESS_KEY_ID
1. Clique em **New repository secret** (botão verde).
2. Em **Name**, digite: `AWS_ACCESS_KEY_ID`
3. Em **Value**, cole o Access key ID copiado da AWS (ex: `AKIAIOSFODNN7EXAMPLE`).
4. Clique em **Add secret**.

### Passo 3.3 — Criar Secret 2: AWS_SECRET_ACCESS_KEY
1. Clique novamente em **New repository secret**.
2. Em **Name**, digite: `AWS_SECRET_ACCESS_KEY`
3. Em **Value**, cole o Secret access key copiado da AWS (string longa).
4. Clique em **Add secret**.

### Passo 3.4 — Criar Secret 3: AWS_REGION
1. Clique em **New repository secret**.
2. Em **Name**, digite: `AWS_REGION`
3. Em **Value**, digite: `us-east-1` (ou região que escolheu na AWS).
4. Clique em **Add secret**.

### Passo 3.5 — Criar Secret 4: DEPLOY_IMAGE
1. Clique em **New repository secret**.
2. Em **Name**, digite: `DEPLOY_IMAGE`
3. Em **Value**, você pode usar:
   - **Se usar Docker Hub:** `seu-usuario-dockerhub/devops-a3:latest`
   - **Se usar AWS ECR:** `<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/devops-unisatc-a3:latest`
   
   (Substitua `ACCOUNT_ID` pelo seu número de conta AWS: Console AWS → Account → My Account)
4. Clique em **Add secret**.

### Passo 3.6 — (Opcional) Adicionar Docker Hub Secrets
Se usar Docker Hub em vez de ECR:
1. Crie Secret: `DOCKERHUB_USERNAME` → seu usuário Docker Hub
2. Crie Secret: `DOCKERHUB_TOKEN` → token gerado em Docker Hub > Account Settings > Security

---

## Parte 4: Verificar que funcionou

### Passo 4.1 — Confirmar Secrets no GitHub
1. Volte a **Settings → Secrets and variables → Actions**.
2. Veja a lista de secrets criados (mostram mascarados com `***`).
3. Se vir os 4 secrets criados (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, DEPLOY_IMAGE), **tá certo!**

### Passo 4.2 — Testar acesso (opcional, via AWS CLI)
Localmente no seu PC:
```bash
aws configure --profile ci-deploy
# Cole o Access Key ID quando pedido
# Cole o Secret Access Key quando pedido
# Digite us-east-1 para region
# Digite json para output format

# Teste se funciona:
aws sts get-caller-identity --profile ci-deploy
```

Deve retornar algo como:
```json
{
    "UserId": "AIDAI...",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/ci-deploy"
}
```

Se funcionar, as chaves estão corretas! ✅

---

## Resumo visual (rápido)

```
AWS Console (criar usuário ci-deploy com chaves)
          ↓
         ↓ Copiar Access Key ID + Secret Access Key
          ↓
GitHub Settings → Secrets and variables → Actions
          ↓
Adicionar 4 secrets (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, DEPLOY_IMAGE)
          ↓
Workflows podem acessar via: ${{ secrets.AWS_ACCESS_KEY_ID }} etc
          ↓
✅ Pronto para CI/CD!
```

---

## Próximos passos

Após adicionar os 4 secrets no GitHub:
1. **Crie a branch `ci/scaffold`** e faça push (commit os arquivos Dockerfile, workflows, etc).
2. **GitHub Actions executa automaticamente**:
   - Workflow `pr-check.yml` roda testes se você abrir PR.
   - Workflow `build-and-push-image.yml` constrói imagem e envia para Docker Hub / ECR.
   - Workflow `deploy-terraform.yml` faz deploy em AWS ECS.

Se quiser guia completo de como testar localmente antes, veja `docs/checklist.md`.

---

**Pronto!** Se ficou com dúvida em alguma etapa, manda mensagem indicando o passo (ex: "travei no passo 2.1") que ajudo.
