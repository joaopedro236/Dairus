# Dairus

**Rede social moderna desenvolvida com React, FastAPI e PostgreSQL.**

Dairus é uma aplicação full-stack para criar contas, publicar conteúdos, conversar com outros usuários e acompanhar perfis e interações. O frontend é desenvolvido com React e Vite, enquanto a API é construída com FastAPI e PostgreSQL.

**Aplicação:** https://dairus.vercel.app

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,js,html,css,python,fastapi,postgres,redis,git,github,vercel,pnpm&perline=7" alt="Tecnologias usadas no Dairus" />
</p>

## Funcionalidades

- Cadastro tradicional e autenticação com e-mail e senha
- Cadastro e login com Google OAuth
- Proteção de ações sensíveis com Google reCAPTCHA v3
- Sessões autenticadas por cookie `HttpOnly`
- Visualização, busca e edição de perfis
- Atualização de nome, descrição, e-mail, senha e foto
- Criação de publicações com título, descrição e imagem opcional
- Feed público de publicações
- Curtidas, descurtidas, comentários e reposts
- Contagem de visualizações
- Separação de publicações curtidas e descurtidas
- Seguimento de perfis e indicação de usuários ativos
- Chat em tempo real com histórico persistido no PostgreSQL
- Cache de publicações e transmissão em tempo real de notificações entre instâncias com Redis
- Notificações com OneSignal
- Interface responsiva e recursos de acessibilidade
- Limitação de requisições por endereço IP

## Tecnologias

### Frontend

- React 19
- Vite 8
- JavaScript
- Tailwind CSS 4
- Google OAuth
- Google reCAPTCHA v3
- OneSignal
- pnpm

### Backend

- Python 3.10 ou superior
- FastAPI
- Uvicorn
- PostgreSQL
- Redis
- Psycopg2
- Argon2
- Google Auth
- Groq
- ImgBB
- WebSockets

### Infraestrutura

- Vercel para o frontend
- Render para o backend
- PostgreSQL hospedado
- Redis hospedado ou local
- GitHub para versionamento

## Estrutura do projeto

```text
Dairus/
├── API/
│   ├── Database/
│   │   ├── Conn/       # Conexões com PostgreSQL e Redis
│   │   └── Database/   # Inicialização das tabelas
│   ├── Middlewares/    # Autenticação por cookie de sessão
│   ├── Routers/
│   │   ├── Posts/      # Rotas de publicações e interações
│   │   └── Users/      # Rotas de usuários e chat
│   ├── Schemas/        # Validações de entrada da API
│   ├── Services/       # Integrações externas
│   ├── Validation/     # Regras de validação
│   ├── main.py         # Inicialização da aplicação FastAPI
│   └── requirements.txt
├── src/
│   ├── Components/     # Componentes reutilizáveis
│   ├── Pages/          # Telas da aplicação
│   ├── Requisitions/   # Funções de comunicação com a API
│   ├── Services/       # Serviços do frontend
│   ├── cryptography/   # Implementações de criptografia
│   ├── decryption/     # Implementações de descriptografia
│   └── StylesGlobals/  # Estilos globais
├── public/
├── .env.example
├── package.json
└── README.md
```

## Pré-requisitos

- Node.js
- pnpm
- Python 3.10 ou superior
- PostgreSQL
- Redis opcional

## Configuração

### 1. Clonar o repositório

```bash
git clone https://github.com/joaopedro236/Dairus.git
cd Dairus
```

### 2. Configurar o frontend

Na raiz do projeto, crie o arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### Variáveis de ambiente

| Variável | Onde é usada | Finalidade |
|---|---|---|
| `VITE_API_URL` | Frontend | URL base da API |
| `VITE_GOOGLE_CLIENT_ID` | Frontend | ID do cliente Google OAuth |
| `VITE_RECAPTCHA_SITE_KEY` | Frontend | Chave pública do reCAPTCHA |
| `key_crypt` | Frontend | Chave usada pelas funções de criptografia AES |
| `DATABASE_URL` | Backend | URL de conexão do PostgreSQL |
| `GOOGLE_CLIENT_ID` | Backend | Validação de tokens do Google |
| `RECAPTCHA_SECRET_KEY` | Backend | Chave secreta do reCAPTCHA |
| `FRONTEND_URLS` | Backend | Origens permitidas pelo CORS, separadas por vírgula |
| `REDIS_URL` | Backend | URL de conexão com Redis para cache e notificações em tempo real entre instâncias |
| `IMGBB_URL` | Backend | Chave ou configuração da integração com ImgBB |
| `GROQ_API_KEY` | Backend | Chave opcional da API Groq |
| `ONESIGNAL_APP_ID` | Backend | ID do aplicativo OneSignal |
| `ONESIGNAL_API_KEY` | Backend | Chave da API OneSignal |

> Variáveis iniciadas por `VITE_` são públicas no build do frontend. Nunca coloque credenciais secretas nelas.

## Executando localmente

### Backend

Na raiz do projeto:

```bash
cd API
python -m venv .venv
```

Ative o ambiente virtual:

Windows PowerShell:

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

Documentação automática:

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

A navegação principal é controlada por estados no componente `App.jsx`, sem React Router. As principais seções são:

| Seção | Descrição |
|---|---|
| `login` | Entrada em uma conta existente |
| `createAccount` | Criação de uma nova conta |
| `Home` | Feed de publicações |
| `Profile` | Perfil e publicações do usuário |
| `CreatePost` | Formulário de nova publicação |
| `LikedOrDeslikedPosts` | Publicações curtidas ou descurtidas |
| `SearchProfile` | Busca e visualização de outros perfis |
| `Chat` | Conversa em tempo real entre usuários |

## Referência da API

Todas as URLs HTTP devem ser combinadas com `VITE_API_URL`.

### Autenticação e usuários

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/createAccount` | Pública | Cria uma conta |
| `POST` | `/createAccount/googleAuth` | Pública | Cria ou autentica uma conta Google |
| `POST` | `/login` | Pública | Realiza o login e cria a sessão |
| `POST` | `/logout` | Sessão necessária | Remove a sessão |
| `GET` | `/checkUser` | Pública | Verifica se existe uma sessão válida |
| `GET` | `/getUser` | Sessão necessária | Retorna dados do usuário autenticado |
| `GET` | `/GetProfile` | Sessão necessária | Lista perfis disponíveis |
| `PUT` | `/editProfile` | Sessão necessária | Atualiza dados do perfil |
| `GET` | `/getLikedPost` | Sessão necessária | Lista publicações curtidas e descurtidas |
| `POST` | `/followProfile` | Sessão necessária | Segue ou deixa de seguir um perfil |
| `PATCH` | `/activeUser` | Sessão necessária | Marca o usuário como ativo |
| `PATCH` | `/inactiveUser` | Sessão necessária | Marca o usuário como inativo |

### Publicações e interações

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `GET` | `/getPosts/{postsQuantity}` | Sessão necessária | Lista uma quantidade definida de publicações |
| `POST` | `/createPost` | Sessão necessária | Cria uma publicação |
| `POST` | `/addLike` | Sessão necessária | Alterna a curtida |
| `POST` | `/deslike` | Sessão necessária | Alterna a descurtida |
| `POST` | `/addView` | Sessão necessária | Incrementa as visualizações |
| `POST` | `/createComment` | Sessão necessária | Adiciona um comentário |
| `POST` | `/addReposted` | Sessão necessária | Adiciona ou remove um repost |

### Chat em tempo real

| Tipo | Rota | Descrição |
|---|---|---|
| WebSocket | `/chat/{room_id}/{user_id}` | Conecta ao chat, com parâmetros opcionais `user_name` e `user_image` |

O chat envia eventos JSON de histórico, presença, mensagens, atualização e exclusão. O histórico é persistido na tabela `chat_messages` no PostgreSQL.

### Autenticação da API

- Sessões são validadas pelo cookie `user_session_token`.
- O cookie é configurado com `HttpOnly`, `SameSite=None`, `Secure` e `Path=/`.
- Rotas não públicas exigem usuário autenticado pelo `AuthMiddleware`.
- Requisições sem sessão recebem `401 Unauthorized`.
- Senhas são armazenadas usando Argon2.
- O backend aplica CORS com base em `FRONTEND_URLS`.
- O middleware limita o número de requisições a até 30 por segundo por endereço IP.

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

O PostgreSQL deve estar disponível antes da inicialização da API. Configure a conexão pela variável `DATABASE_URL`.

Ao iniciar o backend, o projeto cria ou atualiza as tabelas de usuários, publicações e mensagens do chat.

Redis é usado como cache opcional. Se estiver indisponível ou não estiver configurado, o backend continua consultando o PostgreSQL diretamente.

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
key_crypt=sua_chave_de_criptografia
```

### Backend — Render

| Configuração | Valor |
|---|---|
| Runtime | Python |
| Diretório raiz | `API` |
| Comando de build | `pip install -r requirements.txt` |
| Comando de inicialização | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

Configure `DATABASE_URL`, `FRONTEND_URLS`, `GOOGLE_CLIENT_ID`, `RECAPTCHA_SECRET_KEY`, `REDIS_URL`, `IMGBB_URL` e as integrações utilizadas.

## Segurança

- Senhas protegidas com Argon2
- Sessões armazenadas em cookies `HttpOnly`
- Verificação reCAPTCHA em ações sensíveis
- Middleware de autenticação
- CORS restrito por configuração
- Limite de requisições por IP
- Credenciais mantidas em variáveis de ambiente

## Licença

Este projeto está licenciado sob a GNU General Public License v3.0. Consulte o arquivo [LICENSE](LICENSE).
