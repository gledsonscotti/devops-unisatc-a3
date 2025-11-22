# Guia: Criar 2 PRs (1 Passando + 1 Falhando)

**Objetivo:** demonstrar que o CI/CD está funcionando com 2 PRs: uma que passa todos os checks e outra que falha propositalmente nos testes.

---

## Pré-requisitos

- Git configurado localmente
- Branch `master` atualizada com todos os arquivos (Dockerfile, workflows, testes, Terraform)
- Secrets adicionados no GitHub (AWS, DockerHub, etc)

---

## PR 1: PASSANDO ✅ (Branch `ci/scaffold`)

Esta PR contém todos os arquivos scaffold (Dockerfile, workflows, testes, Terraform). Esperado: **todos os checks passam**.

### Passo 1.1 — Criar e mudar para branch

```cmd
cd D:\Faculdade\DevOps\devops-unisatc-a3
git checkout -b ci/scaffold
```

### Passo 1.2 — Adicionar todos os arquivos

```cmd
git add .
git status
```

Você deve ver:
- `Dockerfile`
- `.github/workflows/pr-check.yml`
- `.github/workflows/build-and-push-image.yml`
- `.github/workflows/deploy-terraform.yml`
- `tests/e2e/playwright/*`
- `infra/terraform/*`
- `docs/checklist.md`, `docs/aws-getting-started.md`, `docs/github-secrets-setup.md`, etc

### Passo 1.3 — Fazer commit

```cmd
git commit -m "feat: add Playwright E2E tests, Docker, GitHub Actions workflows, and Terraform infrastructure"
```

### Passo 1.4 — Push para GitHub

```cmd
git push origin ci/scaffold
```

### Passo 1.5 — Abrir PR no GitHub

1. Acesse seu repositório: `https://github.com/seu-usuario/devops-unisatc-a3`
2. GitHub mostra um banner: **"ci/scaffold had recent pushes"**
3. Clique em **Compare & pull request** (ou **New pull request**)
4. Configure:
   - **Base:** `master`
   - **Compare:** `ci/scaffold`
   - **Title:** `feat: Add CI/CD pipeline (Playwright, Docker, GitHub Actions, Terraform)`
   - **Description:** (opcional)
     ```
     - Adds Playwright E2E tests for Author and Article collections
     - Adds GitHub Actions workflows for PR checks, build/push Docker image, and Terraform deploy
     - Adds Dockerfile for containerizing Strapi
     - Adds Terraform infrastructure for AWS ECS + ALB + VPC
     ```
5. Clique em **Create pull request**

### Passo 1.6 — Aguardar checks

1. GitHub Actions executa automaticamente:
   - ❌ `build-and-push-image` pode falhar (depende de DOCKERHUB_* ou ECR estar configurado — não é crítico agora)
   - ✅ `pr-check` roda Playwright tests (deve passar)
   - ⏳ `deploy-terraform` pode fazer plano (requer verificação)
2. Se `pr-check` passar ✅, PR mostra **All checks have passed**.

### Resultado esperado PR 1
```
✅ Status: All checks passed
✅ Tests: CRUD Author e Article funcionam
✅ Pronto para merge
```

---

## PR 2: FALHANDO ❌ (Branch `test/failing-test`)

Esta PR quebra propositalmente um teste para demonstrar que o CI/CD detecta e bloqueia a PR.

### Passo 2.1 — Criar branch a partir de `ci/scaffold`

```cmd
git checkout -b test/failing-test
```

### Passo 2.2 — Editar arquivo de teste para quebrar

Abra o arquivo: `tests/e2e/playwright/author.spec.ts`

Localize esta linha (perto da linha 38):
```typescript
expect(fetched.name).toBe(authorData.name);
```

**Altere para:**
```typescript
expect(fetched.name).toBe('INTENTIONAL_FAILURE_FOR_DEMO');
```

Salve o arquivo (Ctrl+S).

### Passo 2.3 — Fazer commit

```cmd
git add tests/e2e/playwright/author.spec.ts
git commit -m "test: intentionally break test to demo CI failure detection"
```

### Passo 2.4 — Push para GitHub

```cmd
git push origin test/failing-test
```

### Passo 2.5 — Abrir PR no GitHub

1. Acesse seu repositório
2. Clique em **New pull request** (ou GitHub mostra banner de recent pushes)
3. Configure:
   - **Base:** `master`
   - **Compare:** `test/failing-test`
   - **Title:** `test: demo intentional failure in E2E tests`
   - **Description:** (opcional)
     ```
     This PR demonstrates that GitHub Actions CI correctly identifies and blocks PRs with failing tests.
     The failing assertion is intentional for demonstration purposes.
     ```
4. Clique em **Create pull request**

### Passo 2.6 — Aguardar checks

1. GitHub Actions executa:
   - ✅ Setup, checkout, install deps (passa)
   - ❌ **Playwright tests falham** (assertion quebrada)
   - ❌ PR mostra **Some checks have failed**
   - ❌ Botão "Merge pull request" fica **desabilitado**

### Resultado esperado PR 2
```
❌ Status: Some checks have failed
❌ Tests: Assertion failed em author.spec.ts (INTENTIONAL_FAILURE)
❌ Não pode fazer merge até corrigir
```

---

## Comparando as 2 PRs

| Item | PR 1 (ci/scaffold) | PR 2 (test/failing-test) |
|------|------|------|
| **Testes** | ✅ Passam | ❌ Falham |
| **GitHub Status** | ✅ All checks passed | ❌ Some checks failed |
| **Merge liberado?** | ✅ Sim | ❌ Não |
| **Propósito** | Código pronto para produção | Demonstrar CI bloqueando código ruim |

---

## Próximos passos (após criar as 2 PRs)

1. **Visualize as 2 PRs** no GitHub (aba **Pull requests**)
2. **Screenshot/print** das 2 PRs como evidência de CI funcional
3. **(Opcional) Merge PR 1** em `master`:
   - Clique em **Merge pull request** na PR 1
   - Isso trigga o workflow `build-and-push-image.yml` e `deploy-terraform.yml`
   - Imagem é construída e enviada para Docker Hub / ECR
   - Terraform faz deploy em AWS (se secrets forem válidos)

---

## Resolução de problemas

### ❌ Erro: "permission denied" ao fazer push
```
fatal: could not read Username for 'https://github.com': terminal prompts disabled
```
**Solução:** use HTTPS com token ou configure SSH:
```cmd
git remote set-url origin https://seu-token@github.com/seu-usuario/devops-unisatc-a3.git
```

### ❌ PR não mostra opção de "Create pull request"
**Solução:** 
- Verifique se o push foi bem-sucedido: `git push origin ci/scaffold`
- Refresque a página no GitHub

### ❌ Tests não rodão ou timeout
**Solução:** 
- Verifique se `pnpm-lock.yaml` existe no repo
- Verifique se Strapi sobe corretamente localmente: `pnpm dev`
- Se timeout, aumente valor de wait no workflow `pr-check.yml`

### ❌ Workflows não disparam
**Solução:** 
- Verifique se `.github/workflows/*.yml` existem no repositório
- Verifique aba **Actions** no GitHub para logs
- Confirme que branch é `master` (ou `main`, conforme seu repo)

---

## Dicas finais

1. **Antes de abrir PR:** teste localmente:
   ```cmd
   pnpm dev
   pnpm run test:e2e
   ```
   Se passar localmente, deve passar no GitHub.

2. **Visualizar logs do workflow:** GitHub → **Actions** → clique no workflow → veja logs em tempo real.

3. **Guardar evidência:** faça screenshot das 2 PRs (status, checks, etc) para relatório final.

4. **Deletar branches** após merge (opção no GitHub após merge):
   ```cmd
   git branch -D ci/scaffold
   git branch -D test/failing-test
   ```

---

**Pronto!** Após seguir este guia, você terá:
- ✅ PR 1: todos os arquivos de scaffold, testes passando
- ✅ PR 2: teste quebrado propositalmente, CI bloqueando merge
- ✅ Evidência visual de CI/CD funcional

Avisa quando terminar de criar as 2 PRs e passo a próximas etapas! 🚀
