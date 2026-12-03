# Dairus

**Rede social moderna desenvolvida com React, FastAPI e PostgreSQL.**

Dairus é uma aplicação full-stack para criar contas, compartilhar publicações, visualizar perfis e interagir com conteúdo por curtidas e descurtidas. O projeto possui interface web em React e API em Python com FastAPI.

**Aplicação:** https://dairus.vercel.app

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,js,html,css,python,fastapi,postgres,redis,git,github,vercel,render&perline=7" alt="Tecnologias usadas no Dairus" />
</p>

## Funcionalidades

- Cadastro tradicional e login com e-mail e senha
- Cadastro e autenticação com Google OAuth
- Proteção com Google reCAPTCHA v3
- Sessões seguras por cookie HttpOnly
- Visualização e edição de perfil
- Atualização de nome, descrição, e-mail, senha e foto
- Criação de publicações com título, descrição e imagem opcional
- Feed público de publicações
- Curtidas e descurtidas com atualização individual por usuário
- Contagem de visualizações
- Separação de publicações curtidas e descurtidas
- Cache de publicações com Redis
- Limitação de requisições por endereço IP
- Interface responsiva e recursos de acessibilidade

## Tecnologias

### Frontend

- React 19
- Vite 8
- JavaScript
- CSS
- Tailwind CSS
- Google OAuth
- Google reCAPTCHA v3
- pnpm

### Backend

- Python 3
- FastAPI
- PostgreSQL
- Redis
- Psycopg2
- Argon2
- Google Auth
- ImgBB

### Infraestrutura

- Vercel para o frontend
- Render para o backend
- GitHub para versionamento

## Estrutura do projeto

```text
Dairus/
├── API/
│   ├── Database/       # Conexões e inicialização do banco
│   ├── Middlewares/    # Middleware de autenticação
│   ├── Routers/
│   │   ├── Posts/      # Rotas de publicações
│   │   └── Users/      # Rotas de usuários
│   ├── Schemas/        # Modelos de entrada da API
│   ├── Services/       # Redis, reCAPTCHA, ImgBB e integrações
│   ├── Validation/     # Validações dos dados recebidos
│   ├── main.py         # Inicialização da aplicação FastAPI
│   └── requirements.txt
├── src/
│   ├── Components/     # Componentes reutilizáveis
│   ├── Pages/          # Telas da aplicação
│   ├── Requisitions/   # Funções de comunicação com a API
│   ├── Services/       # Serviços do frontend
│   └── StylesGlobals/  # Estilos globais
├── .env.example
├── package.json
└── README.md
```

## Pré-requisitos

- Node.js
- pnpm
- Python 3.10 ou superior
- PostgreSQL
- Redis opcional, mas recomendado

## Instalação

### 1. Clonar o repositório

```bash
git clone https://github.com/joaopedro236/Dairus.git
cd Dairus
```

### 2. Configurar as variáveis de ambiente

Crie um arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Principais variáveis:

| Variável | Finalidade |
|---|---|
| `VITE_API_URL` | URL base da API usada pelo frontend |
| `VITE_GOOGLE_CLIENT_ID` | ID do cliente Google OAuth no frontend |
| `VITE_RECAPTCHA_SITE_KEY` | Chave pública do reCAPTCHA |
| `GOOGLE_CLIENT_ID` | ID do cliente Google OAuth usado no backend |
| `RECAPTCHA_SECRET_KEY` | Chave secreta do reCAPTCHA |
| `DB_HOST` | Host do PostgreSQL |
| `DB_PORT` | Porta do PostgreSQL |
| `DB_NAME` | Nome do banco de dados |
| `DB_USER` | Usuário do PostgreSQL |
| `DB_PASSWORD` | Senha do PostgreSQL |
| `DB_SSLMODE` | Modo SSL do PostgreSQL |
| `FRONTEND_URLS` | Origens permitidas pelo CORS, separadas por vírgula |
| `REDIS_URL` | URL de conexão com Redis |
| `IMGBB_URL` | Endpoint ou chave da integração com ImgBB |
| `GROQ_API_KEY` | Chave opcional da API Groq |

> Variáveis iniciadas por `VITE_` são públicas no build do frontend. Nunca coloque credenciais secretas nelas.

## Executando localmente

### Backend

```bash
cd API
python -m venv .venv
```

Ative o ambiente virtual.

Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Linux/macOS:

```bash
source .venv/bin/activate
```

Instale as dependências e execute a API:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API: http://localhost:8000

Documentação automática do FastAPI:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Frontend

Em outro terminal, na raiz do projeto:

```bash
pnpm install
pnpm dev
```

Frontend: http://localhost:5173

## Scripts

| Comando | Descrição |
|---|---|
| `pnpm dev` | Inicia o servidor de desenvolvimento |
| `pnpm build` | Gera a compilação de produção |
| `pnpm preview` | Visualiza a compilação de produção |
| `pnpm lint` | Executa o Oxlint |

## Interface

A aplicação usa estados internos no componente `App.jsx` em vez de URLs de React Router. As principais seções são:

| Seção | Descrição |
|---|---|
| `login` | Entrada em uma conta existente |
| `createAccount` | Criação de uma nova conta |
| `Home` | Feed de publicações |
| `Profile` | Perfil e publicações do usuário |
| `CreatePost` | Formulário de nova publicação |
| `LikedOrDeslikedPosts` | Publicações curtidas ou descurtidas |

## Referência da API

Todas as URLs abaixo devem ser combinadas com `VITE_API_URL`.

### Autenticação e usuários

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/createAccount` | Pública | Cria uma conta com nome, e-mail e senha |
| `POST` | `/createAccount/googleAuth` | Pública | Cria ou autentica uma conta Google |
| `POST` | `/login` | Pública | Realiza o login e cria o cookie de sessão |
| `GET` | `/checkUser` | Pública | Verifica se existe uma sessão válida |
| `GET` | `/getUser` | Sessão necessária | Retorna dados do usuário e suas publicações |
| `PUT` | `/editProfile` | Sessão necessária | Atualiza dados do perfil |
| `GET` | `/getLikedPost` | Sessão necessária | Lista publicações curtidas e descurtidas pelo usuário |

### Publicações

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `GET` | `/getPosts` | Sessão necessária | Lista todas as publicações |
| `POST` | `/createPost` | Sessão necessária | Cria uma publicação |
| `POST` | `/addLike` | Sessão necessária | Alterna a curtida em uma publicação |
| `POST` | `/deslike` | Sessão necessária | Alterna a descurtida em uma publicação |
| `POST` | `/addView` | Sessão necessária | Incrementa as visualizações de uma publicação |

### Autenticação da API

- Sessões são validadas pelo cookie `user_session_token`.
- O cookie é configurado com `HttpOnly`, `Secure`, `SameSite=None` e `Path=/`.
- Rotas não públicas exigem usuário autenticado pelo `AuthMiddleware`.
- Requisições sem sessão recebem `401 Unauthorized`.
- Senhas são armazenadas usando Argon2.
- O backend aplica CORS com base em `FRONTEND_URLS`.
- Existe limite básico de até 30 requisições por segundo por endereço IP.

## Exemplos de requisição

### Login

```bash
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@example.com","password":"sua-senha","recaptcha_token":"token"}'
```

### Criar publicação

```bash
curl -X POST http://localhost:8000/createPost \
  -b "user_session_token=SEU_TOKEN" \
  -F "title=Minha publicação" \
  -F "description=Conteúdo da publicação" \
  -F "image=@imagem.jpg"
```

### Curtir publicação

```bash
curl -X POST http://localhost:8000/addLike \
  -b "user_session_token=SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"post_id":1}'
```

## Banco de dados

PostgreSQL deve estar disponível antes da inicialização da API. Ao iniciar o backend, o projeto executa os inicializadores de tabelas de usuários e publicações.

Redis é usado para armazenar temporariamente o resultado de `/getPosts` por 60 segundos. Se o Redis estiver indisponível, a consulta ao banco continua sendo executada.

## Deploy

### Frontend — Vercel

| Configuração | Valor |
|---|---|
| Framework | Vite |
| Diretório raiz | `./` |
| Comando de instalação | `pnpm install` |
| Comando de build | `pnpm build` |
| Diretório de saída | `dist` |

Configure no Vercel:

```env
VITE_API_URL=https://sua-api.onrender.com
VITE_RECAPTCHA_SITE_KEY=sua_chave_publica
VITE_GOOGLE_CLIENT_ID=seu_google_client_id
```

### Backend — Render

| Configuração | Valor |
|---|---|
| Runtime | Python |
| Diretório raiz | `API` |
| Comando de build | `pip install -r requirements.txt` |
| Comando de inicialização | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

No backend configure as variáveis de banco de dados, `FRONTEND_URLS`, `GOOGLE_CLIENT_ID`, `RECAPTCHA_SECRET_KEY`, `REDIS_URL`, `IMGBB_URL` e outras integrações utilizadas.

## Segurança

- Senhas protegidas com Argon2
- Sessões armazenadas em cookies HttpOnly
- Verificação reCAPTCHA em ações sensíveis
- Middleware de autenticação
- CORS restrito por configuração
- Limite básico de requisições por IP
- Credenciais mantidas em variáveis de ambiente

## Licença

Este projeto está licenciado sob a GNU General Public License v3.0. Consulte o arquivo [LICENSE](LICENSE).
