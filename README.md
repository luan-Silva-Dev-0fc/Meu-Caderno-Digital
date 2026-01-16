# 💠 Meu Caderno Digital | Kernel Note System

![Status do Projeto](https://img.shields.io/badge/Status-Educacional-cyan?style=for-the-badge)
![Firebase](https://img.shields.io/badge/Database-Firebase-orange?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Framework-Next.js-black?style=for-the-badge)

O **Meu Caderno Digital** é uma interface de gestão de notas e fragmentos de código desenvolvida com estética hacker/futurista. O projeto foca na experiência do utilizador (UX) e na integração simplificada com base de dados NoSQL.

---

## ⚠️ AVISO DE SEGURANÇA E PRIVACIDADE

> [!CAUTION]
> **PROJETO PARA FINS EDUCACIONAIS E TEMPORÁRIOS**
> 
> * **Base de Dados Pública:** As regras do Firebase Firestore foram configuradas para acesso simplificado, tornando a base de dados tecnicamente pública para facilitar a conexão de estudo.
> * **Sem Dados Sensíveis:** Este projeto **NÃO** deve ser utilizado para armazenar senhas reais, dados bancários ou informações pessoais privadas.
> * **Práticas de API:** O código propositadamente não utiliza camadas de segurança complexas ou variáveis de ambiente restritivas no cliente, visando apenas o estudo da lógica de programação.
> * **Exclusão de Dados:** Por ser um ambiente de teste, os dados podem ser limpos ou o projeto desativado sem aviso prévio.

---

## 🚀 Funcionalidades

* **Autenticação por ID:** Sistema de login que gera um ID Numérico único via `Date.now()` para cada novo utilizador.
* **Editor de Código:** Suporte a múltiplas linguagens com realce de sintaxe profissional (Syntax Highlighting).
* **Bloco de Notas:** Modo alternativo para anotações rápidas em texto puro.
* **Interface Glassmorphism:** Fundo dinâmico via CDN, efeitos de desfoque e animações de alta performance com `Framer Motion`.
* **CRUD Completo:** Criar, ler, editar e eliminar registos diretamente no Firebase.

## 🛠️ Tecnologias

* **Front-end:** Next.js (React)
* **Estilização:** Tailwind CSS (Interface responsiva e moderna)
* **Base de Dados:** Firebase Firestore (Tempo real)
* **Ícones e Imagens:** Flaticon, DevIcon e Unsplash (via CDN)
* **Animações:** Framer Motion

## ⚙️ Instalação

Se deseja correr este projeto localmente:

1.  Clone o repositório:
    ```bash
    git clone [https://github.com/seu-usuario/meu-caderno-digital.git](https://github.com/seu-usuario/meu-caderno-digital.git)
    ```
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  Inicie o servidor local:
    ```bash
    npm run dev
    ```
4.  Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 📂 Estrutura de Arquivos Principal

* `/pages/index.js` - Interface de Login (Auth Kernel).
* `/pages/home.js` - Dashboard principal de notas e códigos.
* `/api/usuarios.js` - Configuração de conexão com o Firebase.

---
Desenvolvido como parte de um estudo sobre interfaces modernas e integração de dados. 
**Digital College 2026**