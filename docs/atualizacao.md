# Atualização do Projeto — A3

Data: 20/11/2025

Resumo do que já foi feito (estado atual do repositório local):

- Inspecionei as configurações essenciais do Strapi:
  - `config/server.ts` confirmado que usa `app.keys` via `env.array('APP_KEYS')`.
  - `config/admin.ts` confirmado que espera `ADMIN_JWT_SECRET`, `API_TOKEN_SALT` e `TRANSFER_TOKEN_SALT` via variáveis de ambiente.

- Criei/atualizei arquivo de variáveis de ambiente local (`.env`) com valores de exemplo para desenvolvimento:
  - `APP_KEYS=devKeyOne,devKeyTwo`
  - `ADMIN_JWT_SECRET=<valor-exemplo>`
  - `API_TOKEN_SALT=<valor-exemplo>`
  - `TRANSFER_TOKEN_SALT=<valor-exemplo>`
  - `JWT_SECRET=<valor-exemplo>`

  Observação: esses valores são apenas para desenvolvimento local. Não commitar credenciais sensíveis em repositórios públicos.

- Adicionei um plano de ação detalhado em `docs/plano.md` com passos para:
  - Implementar testes E2E com Playwright (cobrir pelo menos 2 collections)
  - Configurar GitHub Actions (PR checks, build/push Docker image, deploy via Terraform)
  - Dockerizar a aplicação Strapi
  - Criar esqueleto Terraform para deploy em cloud (AWS/Azure sugeridos)

Decisões e motivos:

- Colocar secrets em `.env` local: necessário para permitir o boot do Strapi durante desenvolvimento e nos pipelines locais. Em CI e produção esses valores devem ser colocados como `Secrets` no GitHub (ou provider de CI) e/ou gerenciador de segredos cloud.
- Mantive as alterações limitadas e reversíveis: apenas adição de `.env` e documentação. Não modifiquei fontes ou workflows ainda — aguardo confirmação de provedor cloud e autorização para criar arquivos automáticos.

Próximos passos (priorizados):

1. Confirmar provedor cloud (AWS ou Azure). Isso determina o template Terraform e os secrets necessários.
2. Gerar e commitar os artefatos iniciais (posso criar automaticamente se autorizado):
   - `Dockerfile` no root
   - `.github/workflows/pr-check.yml` (executa Playwright em PRs)
   - `.github/workflows/build-and-push-image.yml` (build + push para Docker Hub/ECR)
   - `.github/workflows/deploy-terraform.yml` (rodar Terraform e aplicar infra)
   - `tests/e2e/playwright/*` (dois testes: `author.spec.ts`, `article.spec.ts` e `playwright.config.ts`)
   - `infra/terraform/` esqueleto (provider, main.tf, variables.tf, outputs.tf)
3. Criar branches e abrir 2 PRs (um que falha os testes e outro que passa) para demonstrar pipelines de PR.
4. Configurar Secrets no GitHub: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (ou `AZURE_CREDENTIALS`), além das variáveis Strapi se necessário para CI.
5. Rodar pipelines e validar deploy final (obter URL pública do serviço).

Comandos úteis locais (Windows `cmd.exe`):

```cmd
cd d:\Faculdade\DevOps\devops-unisatc-a3
pnpm install
pnpm dev
```

Para rodar com `.env` temporário sem arquivo:

```cmd
set "APP_KEYS=devKeyOne,devKeyTwo"
set "ADMIN_JWT_SECRET=<valor>"
set "API_TOKEN_SALT=<valor>"
pnpm dev
```

Notas finais:

- Se quiser, eu posso gerar automaticamente os arquivos de scaffold (Dockerfile, workflows, testes Playwright e esqueleto Terraform). Confirme o provedor cloud (AWS ou Azure) e se devo commitar essas alterações direto nesta branch `master` ou criar uma branch `ci/scaffold` e abrir um PR.

— Fim da atualização —
