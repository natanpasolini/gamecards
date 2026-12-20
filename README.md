# 🎮 Gamecards


Gamecards é uma biblioteca pessoal de jogos. Crie cards para registrar suas notas, horas jogadas e conquistas, com capas, cores e descrições personalizadas.
<div align="center">

![Demonstração do criador de cards](./src/assets/gifs/card-creator.gif)
![Project version](https://img.shields.io/badge/R-2.0.0-blue?style=for-the-badge) ![GitHub language count](https://img.shields.io/github/languages/count/natanpasolini/gamecards?style=for-the-badge)

</div>

## Features

- Criar, editar, excluir e virar cards para consultar a descrição.
- Filtrar a biblioteca por ano e nota.
- Personalizar capas e cores, salvar presets e buscar capas no Steam.
- Guardar a biblioteca no navegador e importar ou exportar backups em JSON.

## Stack atual

| Área | Tecnologias |
| --- | --- |
| Interface | React e TypeScript |
| Desenvolvimento e build | Vite |
| Estilos | Tailwind CSS, daisyUI e CSS |
| Qualidade | Vitest, ESLint e Prettier |
| Publicação | GitHub Pages com workflow manual no GitHub Actions |

## Evolução do Gamecards

O projeto começou com HTML, CSS e JavaScript. Na versão 2.0, reescrevi a biblioteca, o criador e o editor de cards, os filtros e os modais em React e TypeScript, preservando a identidade visual e a compatibilidade com os backups antigos.

A migração também trouxe melhorias para proteger os dados. A importação mostra quantos registros serão substituídos e pede confirmação. Se houver dados locais corrompidos, o app oferece o download do conteúdo original e a restauração da parte afetada.

[Explore o código da versão original](https://github.com/natanpasolini/gamecards/tree/cf5c7eaa17e0a76b73db9898a674f615d5c510fe)

## Rodar localmente

Com Node.js 24 e npm:

```bash
git clone https://github.com/natanpasolini/gamecards.git
cd gamecards
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite no terminal.

```bash
npm run lint    # Verifica o código
npm test        # Executa os testes
npm run build   # Verifica o TypeScript e gera dist/
```

Desenvolvido por [Natan Pasolini](https://www.linkedin.com/in/natan-pasolini).
