# Plano de Ação — A3 (Deploy Strapi + CI/CD + Tests + Terraform)

Resumo
- Objetivo: entrega completa (até 28/11/2025) com Playwright E2E, GitHub Actions (PR checks, build/push Docker image), Terraform deploy em cloud.
- Repositório base: fork de https://github.com/gledsonscotti/devops-unisatc-a3
- Principais peças:
  - Tests E2E com Playwright (pelo menos 2 collections)
  - GitHub Actions:
    - PR check pipeline (executa testes)
    - Workflow de build/push Docker image
    - Workflow de deploy (aplica Terraform e sobe serviço)
  - Docker para a imagem da aplicação
  - Terraform para provisionamento (ex.: AWS ECS / Azure ACI)

Pré-requisitos locais
- Git, pnpm, Node.js (versão compatível com Strapi), Docker, Terraform, AWS CLI / az CLI (conforme provedor)
- Conta Docker Hub (ou repositório de imagens)
- Conta cloud (AWS, Azure ou outro) e credenciais

Estrutura sugerida no repositório
- / (repo root)
  - Dockerfile
  - .github/workflows/
    - pr-check.yml
    - build-and-push-image.yml
    - deploy-terraform.yml
  - infra/terraform/ (Terraform configs)
  - tests/e2e/playwright/ (tests Playwright)
  - docs/PLAN.md (este arquivo)

Passo a passo detalhado

1) Preparar fork e branch
- Fork no GitHub e clone:
  - Windows cmd:
    cd D:\Faculdade\DevOps
    git clone https://github.com/<you>/devops-unisatc-a3.git
    cd devops-unisatc-a3
- Criar branches:
  - feature/playwright
  - ci/docker-terraform

2) Preparar projeto Strapi local
- Instalar dependências e executar:
  - pnpm install
  - pnpm dev
- Se precisar setar variáveis de ambiente (ex.: .env já presente), confirme APP_KEYS, ADMIN_JWT_SECRET, API_TOKEN_SALT, TRANSFER_TOKEN_SALT, JWT_SECRET
- Windows cmd ex:
  set "APP_KEYS=devKeyOne,devKeyTwo"
  pnpm dev

3) Adicionar Playwright (E2E)
- Instalar:
  - pnpm add -D @playwright/test
  - npx playwright install --with-deps
- Estrutura mínima:
  - tests/e2e/playwright/playwright.config.ts
  - tests/e2e/playwright/author.spec.ts    (testes para collection Author)
  - tests/e2e/playwright/article.spec.ts   (testes para collection Article)
- Exemplos de comandos:
  - Local: pnpm exec playwright test --project=chromium
  - Gerar relatórios: pnpm exec playwright show-report
- Testes sugeridos (cada arquivo):
  - Login como Editor (usar credenciais do enunciado)
  - Criar um registro na collection (Author / Article)
  - Validar leitura e edição básica
- Dica: rodar Strapi em background (container ou pnpm dev) antes dos testes

4) Dockerizar Strapi
- Criar Dockerfile (exemplo mínimo):
  - Build com pnpm build (se usar admin build)
  - Expor porta 1337
- Exemplo sequencial:
  - pnpm install --prod
  - pnpm build
  - CMD ["node", "server.js"] ou comando recomendado pelo Strapi
- Testar local:
  - docker build -t <yourhub>/strapi-a3:dev .
  - docker run -p 1337:1337 -e APP_KEYS=... <image>

5) GitHub Actions — PR checks
- Workflow: .github/workflows/pr-check.yml
  - Trigger: pull_request
  - Jobs:
    - checkout, setup Node, cache pnpm, install, run lint (se houver), run unit/e2e tests
    - Para Playwright: use playwright action or run npm scripts headless
  - Secrets necessários (no repositório):
    - TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD (opcional) ou usar credenciais públicas do enunciado
- Objetivo: validar PR automaticamente

6) Criar 2 PRs (um falhando, um passando)
- PR A (failing): criar branch com mudança que quebra testes — por exemplo, alterar texto esperado no teste ou adicionar um assertion falso. Abra PR -> deve falhar pipeline.
- PR B (passing): branch com mudanças corretas; abra PR -> deve passar.

7) GitHub Actions — build & push Docker image
- Workflow: .github/workflows/build-and-push-image.yml
  - Trigger: push to main (ou manual workflow_dispatch)
  - Jobs:
    - build image using Docker buildx
    - tag e push para Docker Hub / ECR:
      - Docker Hub secrets: DOCKERHUB_USERNAME, DOCKERHUB_TOKEN
      - ECR: AWS credentials (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
  - Incluir cache layers para acelerar
- Testar localmente antes de push:
  - docker build -t <repo>:<tag> .
  - docker login -u <user> -p <token> docker.io
  - docker push ...

8) Infraestrutura com Terraform
- Estrutura infra/terraform:
  - main.tf, variables.tf, outputs.tf, provider.tf
- Exemplos de alvo:
  - AWS ECS Fargate (tarefa que puxa imagem do Docker Hub/ECR)
  - Azure Container Instances (ACI) para deploy simples
- Variáveis/segredos:
  - CLOUD provider credentials (AWS_* ou AZURE_*), container image tag
- Passos locais:
  - cd infra/terraform
  - terraform init
  - terraform plan -var-file=... 
  - terraform apply -var-file=... (ou via CI)

9) GitHub Actions — deploy terraform
- Workflow: .github/workflows/deploy-terraform.yml
  - Trigger: push to main (proteger main para merge apenas via PR)
  - Jobs:
    - checkout
    - setup Terraform (hashicorp/setup-terraform)
    - init, plan, apply (apply automático ou manual approval)
    - usar secrets para credenciais cloud e image tag
- Recomendações:
  - Usar workspace/state remoto (S3 + Dynamo / Azure Storage) para estado Terraform
  - Usar aprovações e proteções em ambientes de produção

10) Persistência de dados (opcional/avançado)
- SQLite dentro de container = dados efêmeros (ok para demo), para produção usar RDS, Azure Database ou PVC/EFS.
- Se usar ECS + EFS: montar volume para .tmp/db

11) Lista de secrets (GitHub repo settings > Secrets)
- DOCKERHUB_USERNAME, DOCKERHUB_TOKEN
- AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY (se AWS)
- AZURE_CREDENTIALS (se Azure)
- APP_KEYS, ADMIN_JWT_SECRET, API_TOKEN_SALT, TRANSFER_TOKEN_SALT, JWT_SECRET (se quiser rodar Strapi no CI ou no deploy)
- TF_VAR_* (variáveis Terraform, p.ex. db passwords)

12) Observações de segurança
- Nunca commitar chaves reais no repo
- Gerar valores seguros: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
- Em produção, usar secret managers (AWS Secrets Manager, Azure Key Vault)

13) Validação final / entrega
- Workflow executando do PR até o deploy:
  - PR criado -> pr-check.yml executa Playwright -> PASS/FAIL
  - Merge em main -> build-and-push-image.yml constrói e publica imagem
  - Após push -> deploy-terraform.yml aplica infra e roda container na cloud
- Documentar na README o end-point público e credenciais iniciais

Exemplos rápidos (trechos para adicionar nos arquivos do repo)
- Dockerfile (colocar no root):
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm i -g pnpm && pnpm install --prod
COPY . .
RUN pnpm build
EXPOSE 1337
ENV NODE_ENV=production
CMD ["node", "server.js"]
```

- Comando para build local e run:
```cmd
docker build -t <you>/strapi-a3:latest .
docker run -p 1337:1337 -e APP_KEYS=devKeyOne,devKeyTwo -e ADMIN_JWT_SECRET=<secret> <you>/strapi-a3:latest
```

- Nome e gatilhos para Actions (exemplos):
  - .github/workflows/pr-check.yml -> trigger: pull_request
  - .github/workflows/build-and-push-image.yml -> trigger: push to main
  - .github/workflows/deploy-terraform.yml -> trigger: push to main

Checklist final (antes de entregar)
- [ ] Playwright E2E cobrindo Author + Article
- [ ] GitHub Actions PR check funcionando
- [ ] Dois PRs criados (1 fail / 1 pass) — evidência (links)
- [ ] Docker image publicada em registry (link)
- [ ] Terraform apply cria serviço acessível (url pública)
- [ ] Documentação atualizada (este docs/PLAN.md + readme)

Posso:
- Gerar arquivos example (Dockerfile, workflows, exemplo de tests Playwright e templates Terraform) e abrir PR no seu fork se desejar.
- Gerar o workflow YAMLs completos com placeholders de secrets.

Próximo passo sugerido (rápido)
1. Confirme provedor cloud (AWS ou Azure).
2. Deseja que eu gere os arquivos (Dockerfile + 3 workflows + 2 testes Playwright + skeleton Terraform) e os coloque no repo?  