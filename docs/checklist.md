# Checklist Prático — A3 DevOps

**Status geral:** 70% pronto. Faltam: configurar secrets e criar 2 PRs de teste.

---

## ✅ JÁ FEITO

1. **Testes Playwright (Author + Article)**
   - Arquivo: `tests/e2e/playwright/`
   - O que faz: login na API + cria/edita/deleta registros (CRUD)
   - Rodado com: `pnpm run test:e2e`

2. **GitHub Actions (3 workflows)**
   - `.github/workflows/pr-check.yml` → roda testes em cada PR
   - `.github/workflows/build-and-push-image.yml` → cria imagem Docker
   - `.github/workflows/deploy-terraform.yml` → deploy em AWS

3. **Dockerfile** 
   - Arquivo: `Dockerfile` (root)
   - Rodado com: `docker build -t seu-user/devops-a3:latest .`

4. **Terraform (AWS ECS)**
   - Pasta: `infra/terraform/`
   - Cria: VPC, ALB, ECS cluster, task definition

---

## ❌ PRECISA FAZER AGORA

### Passo 1: Adicionar Secrets no GitHub (5 min)

Vá em: **repositório → Settings → Secrets and variables → Actions → New repository secret**

Crie estes secrets:

| Nome | Valor de Exemplo | Como gerar |
|------|------------------|-----------|
| `DOCKERHUB_USERNAME` | seu-user | seu usuário Docker Hub |
| `DOCKERHUB_TOKEN` | abc123xyz | Docker Hub > Account Settings > Security > New Access Token |
| `AWS_ACCESS_KEY_ID` | AKIA...| AWS IAM > Users > Security credentials > Access key |
| `AWS_SECRET_ACCESS_KEY` | aws_secret... | AWS IAM > Users > Security credentials > Access key |
| `AWS_REGION` | us-east-1 | qualquer região AWS (ex: us-east-1, sa-east-1) |
| `DEPLOY_IMAGE` | seu-user/devops-a3:latest | seu usuário Docker Hub / nome da imagem |

**Pronto:** os workflows agora podem acessar esses valores e fazer deploy.

---

### Passo 2: Testar localmente (10 min)

Terminal 1 - Levantar Strapi:
```cmd
cd D:\Faculdade\DevOps\devops-unisatc-a3
pnpm install
pnpm dev
```

Terminal 2 - Rodar testes:
```cmd
pnpm exec playwright install --with-deps
pnpm run test:e2e
```

**Resultado esperado:** testes passam (CRUD Author/Article funcionam).

---

### Passo 3: Criar 2 PRs de teste (15 min)

#### PR 1 - PASSANDO (esperado: ✅)

```cmd
git checkout -b ci/scaffold
git add .
git commit -m "Add Playwright, Docker, GitHub Actions, Terraform"
git push origin ci/scaffold
```

Abra PR no GitHub: `ci/scaffold` → `master`
- GitHub Actions vai executar
- Testes vão passar
- Status: ✅ All checks passed

#### PR 2 - FALHANDO (esperado: ❌)

```cmd
git checkout -b test/failing-test
```

Edite `tests/e2e/playwright/author.spec.ts` e altere uma linha:
```diff
- expect(fetched.name).toBe(authorData.name);
+ expect(fetched.name).toBe('WRONG_NAME');  // vai falhar propositalmente
```

```cmd
git add tests/
git commit -m "Intentionally break test to demo CI failure"
git push origin test/failing-test
```

Abra PR no GitHub: `test/failing-test` → `master`
- GitHub Actions vai executar
- Testes vão **falhar**
- Status: ❌ Some checks failed

**Pronto:** você tem 2 PRs demonstrando CI funcionando.

---

## 📋 Checklist Final

- [ ] Secrets criados no GitHub (6 secrets)
- [ ] Testes Playwright passam localmente
- [ ] PR 1 (ci/scaffold) criada e passando
- [ ] PR 2 (test/failing-test) criada e falhando
- [ ] Terraform testado: `terraform init && terraform plan -var "image=seu-user/devops-a3:latest"`

---

## 🚀 Próximas etapas (opcional)

- Fazer merge de `ci/scaffold` em `main/master`
- Workflow de build/push Docker executa automaticamente
- Workflow de Terraform deploy executa e sobe o serviço em AWS ECS
- Acessar URL pública do ALB

---

Data: 22/11/2025
