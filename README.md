# TrilhaVerde Guia — Projeto Final Mobile II (Aluno 19)

Aplicativo mobile-first para registrar e visualizar pontos de interesse em parques e trilhas, como mirantes, nascentes e sinalizações. O MVP inclui autenticação, persistência no Supabase, mapa interativo, GPS e câmera nativa via Capacitor.

## Funcionalidades implementadas

- Cadastro e login com Supabase Auth (e-mail e senha).
- Listagem dos pontos do usuário autenticado.
- Criação de waypoint com nome, dificuldade, coordenadas GPS e foto opcional.
- Mapa interativo com marcadores usando React Leaflet + OpenStreetMap.
- Exclusão de pontos cadastrados.
- Políticas RLS para cada usuário acessar apenas os próprios registros.
- Interface responsiva, pensada primeiro para celular.

## Tecnologias

React, Vite, Tailwind CSS, Supabase (Auth + PostgreSQL), Capacitor, `@capacitor/geolocation`, `@capacitor/camera`, React Leaflet e OpenStreetMap.

## 1. Requisitos

- Node.js 20 ou superior
- npm
- Conta/projeto no Supabase
- Android Studio para gerar e executar a versão Android
- Celular Android para testar GPS e câmera nativos

## 2. Instalação

Abra a pasta do projeto no VS Code e execute:

```bash
npm install
```

Crie um arquivo `.env` na raiz (faça uma cópia de `.env.example`) e preencha:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
```

No Supabase, encontre esses dados em **Project Settings > API**. Use a chave pública/anon (ou publishable key), nunca a `service_role` no aplicativo.

## 3. Configurar o banco de dados

1. Abra o projeto no Supabase.
2. Entre em **SQL Editor**.
3. Abra `supabase/schema.sql`, copie todo o conteúdo e execute.
4. Em **Authentication > Providers**, confirme que o provedor Email está habilitado.
5. Para testes, você pode desativar temporariamente a confirmação de e-mail em Authentication > Settings. Em produção, mantenha a confirmação habilitada.

A tabela `pontos_trilha` guarda `user_id`, nome, dificuldade, foto em Base64 e coordenadas. As políticas RLS garantem que cada conta veja e altere somente os próprios pontos.

> Observação: Base64 no PostgreSQL é adequado apenas para um MVP pequeno. Para muitas fotos, o ideal é migrar as imagens para o Supabase Storage e salvar no banco somente a URL.

## 4. Executar no navegador

```bash
npm run dev
```

Abra o endereço local informado pelo Vite. O mapa usa OpenStreetMap e precisa de internet. GPS e câmera no navegador dependem das permissões do navegador e de contexto seguro (localhost/HTTPS). Para validar os plugins nativos, execute no Android.

## 5. Preparar Android com Capacitor

O projeto já contém `capacitor.config.json`. Execute:

```bash
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

No Android Studio, aguarde a sincronização do Gradle e execute em um aparelho ou emulador. Para sincronizar alterações futuras:

```bash
npm run build
npx cap sync android
```

### Permissões Android

Confira se o arquivo `android/app/src/main/AndroidManifest.xml` contém estas permissões antes da tag `<application>`:

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
```

Os plugins do Capacitor também solicitam permissões durante o uso. Teste em aparelho físico para validar o GPS e a câmera.

## 6. Telas da jornada

1. **Login/Cadastro:** autenticação por e-mail e senha.
2. **Pontos Mapeados:** mapa, contagem e lista dos pontos salvos pelo usuário.
3. **Salvar Waypoint:** formulário com nome e dificuldade, captura de GPS e foto opcional.

## 7. Estrutura de pastas

```text
TrilhaVerde-Guia-Aluno19/
├── public/
├── src/
│   ├── components/
│   │   └── MapView.jsx
│   ├── lib/
│   │   ├── native.js
│   │   └── supabase.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   └── schema.sql
├── .env.example
├── capacitor.config.json
├── package.json
└── README.md
```

## 8. Checklist para entrega

- [ ] Preencher `.env` com as credenciais do Supabase.
- [ ] Executar `supabase/schema.sql`.
- [ ] Testar cadastro e login.
- [ ] Criar um ponto e conferir se aparece na lista e no mapa.
- [ ] Testar GPS e câmera em um celular Android.
- [ ] Gerar build com `npm run build`.
- [ ] Criar/publicar o repositório GitHub `mvp-aluno19-trilhaverde`.
- [ ] Não enviar o arquivo `.env` para o GitHub.

## 9. Observações

- O mapa inicia em uma localização aproximada de Sorocaba como referência visual; os marcadores aparecem nas coordenadas reais salvas pelo GPS.
- A aplicação exige configuração de um projeto Supabase próprio para autenticação e banco funcionarem.
- A integração nativa depende da instalação das dependências e da criação da pasta Android pelo Capacitor.
