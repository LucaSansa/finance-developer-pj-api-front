# Finance PJ Frontend

Aplicação web para apoiar profissionais PJ no acompanhamento e na organização de fechamentos financeiros mensais. O frontend oferece uma interface para consultar, cadastrar, editar e excluir fechamentos, além de solicitar relatórios, comunicando-se com a [Finance PJ API](https://github.com/LucaSansa/finance-developer-pj-api).

## Visão geral

O dashboard reúne os fechamentos por ano e apresenta um resumo mensal. Em cada fechamento, é possível registrar valores de notas fiscais, custos operacionais e despesas pessoais, consultar os valores consolidados e gerar um relatório em PDF ou CSV.

A aplicação também inclui os fluxos de autenticação e gerenciamento de perfil necessários para acessar os dados associados à conta. A API é um projeto separado e deve estar disponível para que esses recursos funcionem.

## Funcionalidades

- Cadastro, login e encerramento de sessão.
- Confirmação de e-mail, reenvio da confirmação, recuperação de senha e confirmação de alteração de e-mail.
- Renovação da sessão por meio do cookie de refresh token da API.
- Consulta e edição do perfil, incluindo percentual de imposto, solicitação de alteração de e-mail e alteração de senha.
- Dashboard com seleção de ano, listagem de fechamentos e resumos mensais.
- Cadastro, consulta, edição e exclusão de fechamentos financeiros.
- Registro de valores de notas fiscais, custos de contabilidade e contribuição individual, percentual de imposto e despesas pessoais categorizadas.
- Apresentação dos valores consolidados do fechamento, incluindo arrecadação, custos e saldo estimado.
- Geração e download de relatórios de fechamentos salvos nos formatos PDF e CSV.

As notas fiscais são informadas como parte dos dados do fechamento; o frontend não implementa uma área independente de gerenciamento de faturas.

## Tecnologias utilizadas

| Tecnologia | Responsabilidade no projeto |
| --- | --- |
| React 19 | Construção da interface por componentes. |
| TypeScript | Tipagem de componentes, formulários e contratos de dados da API. |
| Vite 7 | Servidor de desenvolvimento e geração do build de produção. |
| React Router 7 | Navegação entre páginas e proteção das rotas autenticadas. |
| Axios | Requisições HTTP, envio de credenciais e interceptação de respostas da API. |
| TanStack Query 5 | Consultas e mutações remotas, cache, invalidação e polling do status de relatórios. |
| Zustand | Estado global da sessão, com persistência seletiva dos dados do usuário. |
| React Hook Form e Yup | Gerenciamento e validação de formulários. |
| Tailwind CSS 4 | Estilização e composição de layouts responsivos. |
| Material UI | Componentes de interface utilizados em partes da aplicação. |
| `react-hot-toast` | Notificações de sucesso e erro. |
| `lucide-react` | Ícones da interface. |

## Arquitetura e organização

O código da aplicação está organizado em `src/`:

```text
src/
├── components/     # Componentes reutilizáveis e hooks ligados a componentes
├── pages/
│   ├── private/    # Dashboard, fechamento mensal e perfil
│   └── public/     # Autenticação, cadastro e fluxos de e-mail/senha
├── routes/         # Rotas públicas, privadas e proteção de acesso
├── services/       # Cliente HTTP, chamadas à API e hooks de consulta/mutação
├── stores/         # Estado global da sessão
└── utils/
    ├── schemas/    # Esquemas Yup de validação
    └── ...         # Formatação, máscaras e funções auxiliares
```

- **Páginas e componentes:** páginas compõem a experiência de cada rota; componentes como campos, cartões mensais, tabelas e modal de fechamento são mantidos em módulos próprios e reutilizados.
- **Serviços:** `src/services/` reúne chamadas HTTP e hooks do TanStack Query por domínio, como autenticação, perfil, fechamentos, tipos de despesas e relatórios.
- **Estado:** Zustand mantém a sessão do usuário. O TanStack Query gerencia os dados remotos e o cache, invalidando as consultas relacionadas depois de alterações em fechamentos e perfil.
- **Formulários:** React Hook Form integra os formulários aos esquemas Yup por meio de `yupResolver`; utilitários aplicam máscaras e conversões de valores monetários.
- **Rotas:** páginas privadas são envolvidas por `ProtectedRoute`; usuários sem token de acesso são enviados para `/signin`.
- **Tratamento de erros:** erros de consultas e mutações são apresentados como notificações, usando a mensagem retornada pela API quando disponível.

## Conceitos aplicados

- **Componentização e reutilização:** campos de entrada, seletores, cartões e tabelas são separados em componentes com responsabilidades específicas.
- **Integração REST tipada:** os serviços organizam as operações HTTP por domínio e definem tipos para parâmetros, payloads e respostas.
- **Separação entre estado local e remoto:** dados de autenticação ficam no store Zustand; dados de fechamentos, perfil e relatórios são consultados e armazenados em cache pelo TanStack Query.
- **Sincronização de dados após mutações:** criação, edição e exclusão de fechamentos invalidam as consultas correspondentes para atualizar o dashboard e a tela de edição.
- **Validação de entrada:** esquemas Yup são aplicados em formulários e erros de validação são associados aos campos pelo React Hook Form.
- **Tratamento de autenticação:** o token de acesso é enviado como Bearer; respostas `401` em chamadas protegidas podem renovar a sessão e repetir a requisição.
- **Tratamento de erros e feedback:** mensagens da API são normalizadas e exibidas ao usuário; ações também fornecem feedback de sucesso.
- **Formatação de dados:** utilitários centralizam máscara e conversão monetária, formatação de moeda e datas, além da máscara e validação de CNPJ.
- **Responsividade:** layouts usam classes responsivas do Tailwind CSS, por exemplo, para reorganizar a grade de fechamentos em diferentes larguras de tela.
- **Processamento assíncrono:** relatórios são solicitados à API como tarefas, acompanhados até a conclusão e baixados quando ficam disponíveis.

## Integração com a API

A aplicação utiliza `VITE_API_BASE_URL` como URL base do cliente Axios. Configure-a no arquivo `.env` na raiz do frontend. Por exemplo, para uma API local:

```env
VITE_API_BASE_URL=http://localhost:3000
```

O arquivo `.env` é ignorado pelo Git. Variáveis com prefixo `VITE_` são incorporadas ao código executado no navegador; não armazene segredos nelas.

O cliente HTTP envia cookies (`withCredentials`) e adiciona o token de acesso no cabeçalho `Authorization: Bearer`. O refresh token é mantido pela API em cookie `HttpOnly`; após a renovação, o frontend atualiza o token em memória e repete a chamada protegida. Se a renovação falhar, a sessão é encerrada e o usuário é direcionado ao login. Para evitar múltiplas renovações concorrentes, chamadas que recebem `401` aguardam o mesmo processo de refresh.

Os principais fluxos de comunicação são:

1. **Autenticação e perfil:** cadastro, login, operações de e-mail e senha, consulta e atualização do usuário.
2. **Fechamentos:** listagem paginada com filtros de data, consulta individual, criação, edição e exclusão.
3. **Despesas:** consulta dos tipos de despesa fornecidos pela API; despesas são associadas ao fechamento.
4. **Relatórios:** solicitação em `/monthly-closing/:id/reports`, consulta periódica do status em `/reports/:id` e download em `/reports/:id/download`. A interface consulta o status a cada dois segundos enquanto a tarefa está na fila ou em processamento e inicia o download quando concluída. A API depende do worker e da fila de relatórios descritos na documentação do backend.

Para desenvolvimento local, a API precisa estar acessível e permitir por CORS a origem do frontend com credenciais. A documentação atual da API informa que `FRONTEND_URL` não altera, por si só, a origem permitida pelo CORS; confira as instruções e a configuração de CORS no [README da API](https://github.com/LucaSansa/finance-developer-pj-api). O endereço local padrão do Vite é `http://localhost:5173`.

## Pré-requisitos

- Node.js 20.19+ ou 22.12+ (requisitos do Vite 7).
- npm.
- A [Finance PJ API](https://github.com/LucaSansa/finance-developer-pj-api) em execução e configurada para aceitar a origem do frontend.

O worker e a infraestrutura de fila de relatórios da API também devem estar ativos para gerar relatórios.

## Instalação e execução

Na raiz deste repositório:

1. Instale as dependências conforme o lockfile:

   ```bash
   npm ci
   ```

2. Crie um arquivo `.env` na raiz com a URL da API:

   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```

   Ajuste o endereço se a API estiver em outro host ou porta.

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   O Vite informa no terminal o endereço local da aplicação; por padrão, é `http://localhost:5173`.

## Build e produção

Gere a versão de produção com:

```bash
npm run build
```

O script executa `tsc -b` e, se a verificação de tipos for concluída, `vite build`. Os arquivos estáticos são gerados em `dist/`. Configure `VITE_API_BASE_URL` para a API do ambiente de publicação antes de gerar o build.

Para servir o build localmente e conferi-lo:

```bash
npm run preview
```

Na hospedagem, configure o servidor para entregar `index.html` como fallback das rotas do React Router quando uma rota da aplicação for acessada diretamente.

## Testes

O projeto não possui script de testes automatizados nem arquivos de teste no repositório. Os comandos disponíveis para verificação são:

```bash
npm run lint
npm run build
```

## Licença

O `package.json` declara a licença como `UNLICENSED`; este repositório não declara uma licença de uso ou redistribuição.
