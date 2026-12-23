# Personal Portfolio

A responsive personal portfolio built with React and Vite to showcase projects, technical skills, and development experience.

[Live Demo](https://portfolio-ten-pink-24.vercel.app/) • [GitHub](https://github.com/Bokka-kartik/Portfolio)

## Overview

This project is a personal portfolio site that showcases public GitHub repositories with category filters, project links, experience, and contact information.

The site is built as a single-page React app with a saved dark/light theme preference and an auto-fading photo carousel.

## Features

- Responsive single-page portfolio layout
- Hero section with introduction and call-to-action buttons
- Auto-fading portrait carousel with manual controls
- Featured project showcase
- Links to public repositories and available live demos
- Skills and experience section
- Project category filters
- Contact section for outreach
- Persistent light/dark theme toggle
- Vite-based frontend setup

## Tech Stack

- React
- Vite
- JavaScript
- Custom responsive CSS
- React Icons
- Lucide React

## Project Structure

```txt
Portfolio/
├── public/
├── src/
│   ├── components/
│   ├── contexts/
│   ├── data/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── package-lock.json
```

## Getting Started

### Prerequisites

- Node.js 24 LTS (recommended). The locked Vite and ESLint versions together require `^20.19.0 || ^22.13.0 || >=24`.
- npm

### Installation

```bash
git clone https://github.com/Bokka-kartik/Portfolio.git
cd Portfolio
npm ci
```

### Run locally

```bash
npm run dev
```

The app will run in development mode, usually at:

```txt
http://localhost:5173/
```

### Check the production build

```bash
npm run lint
npm run build
npm run preview
```

Open the local preview URL and run [the browser checks](tests/preview.js) in its developer console. They exercise theme storage failures, reduced motion, filters and project links.

## Deployment

This portfolio is deployed on Vercel:

- Live Demo: https://portfolio-ten-pink-24.vercel.app/

## Preview

This project is best showcased through the live portfolio itself rather than long descriptive text. A screenshot or project preview image can be added here to highlight the homepage and portfolio sections.

## Author

GitHub: [Bokka-kartik](https://github.com/Bokka-kartik)
