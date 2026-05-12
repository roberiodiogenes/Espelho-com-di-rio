# 🌸 Mirror Diary — Guia Completo de Build e Publicação na Play Store

## Visão Geral do Projeto

**Nome do app:** Mirror Diary  
**Pacote:** com.mirrordiary  
**Versão:** 1.0.0  
**Framework:** React Native 0.73  
**Plataforma:** Android (mínimo Android 6.0 / API 23)

---

## 📋 PRÉ-REQUISITOS

Instale as seguintes ferramentas no seu computador:

### 1. Node.js
- Baixe em: https://nodejs.org
- Versão mínima: **18.x**
- Verifique: `node --version`

### 2. Java Development Kit (JDK)
- Baixe o JDK 17: https://adoptium.net
- Verifique: `java -version`

### 3. Android Studio
- Baixe em: https://developer.android.com/studio
- Durante a instalação, selecione:
  - ✅ Android SDK
  - ✅ Android SDK Platform
  - ✅ Android Virtual Device (AVD)
- Após instalar, abra e vá em: SDK Manager → SDK Platforms
  - Instale: **Android 14 (API 34)** e **Android 6.0 (API 23)**

### 4. Variáveis de Ambiente (Windows)
Adicione ao PATH do sistema:
```
ANDROID_HOME = C:\Users\<seu-usuario>\AppData\Local\Android\Sdk
Path += %ANDROID_HOME%\platform-tools
Path += %ANDROID_HOME%\tools
```

### 4. Variáveis de Ambiente (Mac/Linux)
Adicione ao ~/.bashrc ou ~/.zshrc:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## 🚀 PASSO A PASSO: CONFIGURAR O PROJETO

### Passo 1: Inicializar o projeto React Native

Abra o terminal e execute:
```bash
# Criar novo projeto React Native com o nome correto
npx react-native@0.73 init MirrorDiary --package-name com.mirrordiary

# Entrar na pasta do projeto
cd MirrorDiary
```

### Passo 2: Copiar os arquivos do projeto

Copie os seguintes arquivos deste pacote para a pasta do projeto:
```
App.tsx                          → MirrorDiary/App.tsx
src/screens/HomeScreen.tsx       → MirrorDiary/src/screens/HomeScreen.tsx
src/screens/MirrorScreen.tsx     → MirrorDiary/src/screens/MirrorScreen.tsx
src/screens/DiaryScreen.tsx      → MirrorDiary/src/screens/DiaryScreen.tsx
src/screens/NewEntryScreen.tsx   → MirrorDiary/src/screens/NewEntryScreen.tsx
src/screens/EntryDetailScreen.tsx→ MirrorDiary/src/screens/EntryDetailScreen.tsx
src/screens/PDFPreviewScreen.tsx → MirrorDiary/src/screens/PDFPreviewScreen.tsx
android/app/build.gradle         → MirrorDiary/android/app/build.gradle
android/app/src/main/AndroidManifest.xml → (substituir o existente)
```

### Passo 3: Instalar dependências

```bash
npm install

# Ou usando yarn:
yarn install
```

### Passo 4: Instalar pods (apenas iOS — pule para Android)
```bash
cd ios && pod install && cd ..
```

### Passo 5: Adicionar permissões extras no Android

Edite `android/app/src/main/res/xml/file_paths.xml` (crie se não existir):
```xml
<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-files-path name="external_files" path="." />
    <external-path name="external_storage" path="." />
    <files-path name="files" path="." />
    <cache-path name="cache" path="." />
</paths>
```

---

## 🔑 PASSO A PASSO: GERAR KEYSTORE (Assinatura do App)

A keystore é como uma "assinatura digital" obrigatória para a Play Store.

### ⚠️ GUARDE O ARQUIVO KEYSTORE COM SEGURANÇA! Se perdê-la, não poderá atualizar o app.

```bash
# Execute este comando no terminal (dentro da pasta android/app)
cd android/app

keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore mirror-diary-release.keystore \
  -alias mirrordiary \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Você será solicitada a preencher:
- **Senha da keystore**: crie uma senha forte (ex: MirrorDiary@2024!)
- **Nome e sobrenome**: seu nome
- **Unidade organizacional**: pode deixar em branco (pressione Enter)
- **Organização**: nome do seu negócio (ou seu nome)
- **Cidade/Município**: sua cidade
- **Estado/Província**: seu estado
- **País**: BR

### Criar arquivo keystore.properties

Na pasta `android/`, crie o arquivo `keystore.properties`:
```properties
storeFile=mirror-diary-release.keystore
storePassword=SUA_SENHA_AQUI
keyAlias=mirrordiary
keyPassword=SUA_SENHA_AQUI
```

---

## 🏗️ PASSO A PASSO: COMPILAR O APP

### Teste no emulador (durante desenvolvimento)
```bash
# No terminal 1: iniciar o servidor Metro
npx react-native start

# No terminal 2: compilar e rodar no emulador
npx react-native run-android
```

### Gerar APK de Release (para testes externos)
```bash
cd android
./gradlew assembleRelease

# O APK estará em:
# android/app/build/outputs/apk/release/app-arm64-v8a-release.apk
```

### Gerar AAB (Bundle) para a Play Store ← USE ESTE
```bash
cd android
./gradlew bundleRelease

# O AAB estará em:
# android/app/build/outputs/bundle/release/app-release.aab
```

---

## 📱 PASSO A PASSO: PUBLICAR NA GOOGLE PLAY STORE

### 1. Criar conta de desenvolvedor
- Acesse: https://play.google.com/console
- Taxa única de **US$ 25** (≈ R$ 130)
- Use uma conta Google pessoal ou empresarial

### 2. Criar novo aplicativo
1. Clique em **"Criar app"**
2. Preencha:
   - **Nome do app:** Mirror Diary
   - **Idioma padrão:** Português (Brasil)
   - **App ou jogo:** App
   - **Grátis ou pago:** Grátis (recomendado para início)
3. Aceite as políticas e clique em **Criar app**

### 3. Configurar a ficha do app (Store Listing)

**Detalhes do app:**
- **Título:** Mirror Diary - Espelho & Diário
- **Descrição curta** (80 caracteres):
  ```
  Seu espelho, sua selfie e seu diário em um só lugar 🌸
  ```
- **Descrição longa** (4000 caracteres):
  ```
  Mirror Diary é o aplicativo perfeito para mulheres que amam 
  se registrar e guardar suas memórias mais especiais.

  ✨ ESPELHO INTELIGENTE
  Use a câmera frontal como um espelho e tire sua selfie do dia 
  com um clique. Suas fotos são salvas automaticamente na galeria 
  em uma pasta especial "MirrorDiary".

  📖 DIÁRIO COM SELFIES
  Combine sua selfie com uma nota escrita e crie páginas de diário 
  únicas. Registre como você está se sentindo, o que aconteceu no 
  seu dia, seus sonhos e pensamentos.

  📄 GERE PDFs ELEGANTES
  Transforme suas páginas de diário em PDFs com design sofisticado, 
  prontos para guardar no celular ou compartilhar com quem você ama.

  🔒 PÁGINAS CONFIDENCIAIS
  Proteja suas notas mais íntimas com senha. O PDF de páginas 
  confidenciais só pode ser aberto com a senha que você escolheu.

  🌸 DESIGN FEMININO E ELEGANTE
  Interface pensada especialmente para mulheres, com cores rosê, 
  lavanda e dourado que encantam à primeira vista.

  📵 100% OFFLINE
  Funciona sem internet. Seus dados ficam apenas no seu celular, 
  com total privacidade e segurança.

  Mirror Diary — Porque cada dia merece ser lembrado. 💕
  ```

### 4. Assets visuais necessários

Você precisará criar (use Canva, Figma ou Adobe):

| Asset | Tamanho | Descrição |
|-------|---------|-----------|
| Ícone do app | 512x512 px PNG | Fundo roxo/rosê, espelho estilizado |
| Capa da Play Store | 1024x500 px JPG/PNG | Banner atrativo |
| Screenshots | Mín. 2, máx. 8 | Capturas das telas do app |
| Screenshot tablet | Opcional | Para tablets |

**Dicas para o ícone:**
- Use fundo degradê roxo (#9d4edd) para rosê (#f4c2c2)
- Emoji de espelho 🪞 ou espelho estilizado no centro
- Bordas arredondadas (o Android arredonda automaticamente)

### 5. Classificação de conteúdo
1. Vá em **"Classificação de conteúdo"**
2. Preencha o questionário
3. O app receberá: **Livre (L)** - adequado para todas as idades

### 6. Público-alvo e conteúdo
- Público-alvo: **18+** (adultos)
- Ou: **Todos os públicos** (se não há conteúdo adulto)

### 7. Upload do AAB
1. Vá em **"Versões do app" → "Produção"**
2. Clique em **"Criar nova versão"**
3. Faça upload do arquivo `app-release.aab`
4. Notas da versão:
   ```
   ✨ Versão 1.0.0 — Lançamento inicial
   
   • Espelho com câmera frontal
   • Diário com selfie e notas
   • Geração de PDF elegante
   • Proteção com senha
   • Interface 100% em português
   ```

### 8. Revisão e publicação
1. Complete todas as seções marcadas com ✅
2. Clique em **"Enviar para revisão"**
3. Aguarde: geralmente **3 a 7 dias úteis**
4. Você receberá um e-mail quando aprovado

---

## ✅ CHECKLIST FINAL PARA A PLAY STORE

Antes de enviar, confirme:

- [ ] AAB gerado com versão assinada (release)
- [ ] Ícone 512x512 px criado
- [ ] Mínimo 2 screenshots adicionadas
- [ ] Descrição do app preenchida em português
- [ ] Classificação de conteúdo concluída
- [ ] Política de privacidade criada e linkada *
- [ ] País de distribuição selecionado (Brasil + outros)

### * Política de Privacidade (obrigatória)

A Play Store exige uma política de privacidade quando o app usa câmera.
Crie uma página simples no Google Sites ou use:
- https://app-privacy-policy-generator.nisrulz.com (gratuito)

Exemplo de texto para incluir:
```
O Mirror Diary não coleta, transmite ou armazena dados pessoais 
em servidores externos. Todas as fotos e notas permanecem 
exclusivamente no dispositivo da usuária. O aplicativo funciona 
100% offline e não requer conta ou cadastro.
```

---

## 📞 SUPORTE E PRÓXIMOS PASSOS

### Melhorias futuras sugeridas (versão 2.0):
- Backup na nuvem (Google Drive)
- Temas de capa para o PDF
- Lembretes diários para escrever no diário
- Filtros para as selfies
- Widget na tela inicial

### Contato para dúvidas técnicas:
Abra uma nova conversa com este assistente descrevendo o erro encontrado.

---

*Guia criado para Mirror Diary v1.0.0 • React Native 0.73 • Android*
