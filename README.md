# Palette — Color & Typography Generator

A design exploration tool that helps developers and designers discover cohesive color palettes and typography combinations for their projects.

Palette provides curated color schemes based on design moods and project purposes, along with carefully selected font pairings to help create consistent visual identities.

## Features

### 🎨 Color Palette Generator
- Generate curated color palettes based on different moods:
  - Calm
  - Bold
  - Minimal
  - Playful
  - Elegant
  - Earthy
- Select a project purpose, such as SaaS, portfolio, e-commerce, dashboard, or personal blog.
- Explore five-color palettes with HEX codes, names, and descriptions.
- Regenerate palettes to explore different combinations.
- Copy individual HEX codes with a single click.

### ✍️ Typography Pairings
- Explore curated Google Fonts combinations.
- Discover heading and body font pairings.
- View font weights and styles.
- Understand the design reasoning behind each pairing.

### 👀 Live Preview
- Experiment with colors and typography.
- Preview how design choices work together.
- Explore combinations before implementing them in a project.

## Tech Stack

- **Frontend:** React.js
- **Build Tool:** Vite
- **Styling:** CSS
- **Language:** JavaScript
- **Fonts:** Google Fonts

## Project Structure

```text
src/
├── components/
│   ├── Navbar.jsx
│   ├── Hero.jsx
│   ├── Colors.jsx
│   ├── Preview.jsx
│   └── Typography.jsx
├── data/
│   ├── palettes.js
│   └── fontPairings.js
├── App.jsx
├── App.css
└── index.css
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the project

```bash
cd my-project
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL provided by Vite.

## Design Philosophy

The goal is to make design exploration more accessible without relying on completely random color combinations or arbitrary font selections.

The project uses curated datasets and predefined design rules to provide combinations that are more consistent with their intended moods and use cases.

## Future Improvements

- Expand the curated palette and typography datasets.
- Add accessibility checks for color contrast.
- Introduce export options for CSS variables.
- Allow users to save favorite combinations.
- Improve live previews with additional design templates.

## License

This project is currently intended for learning and personal development.

![alt text](image-3.png)
![alt text](image-4.png)
![alt text](image-5.png)
![alt text](image-6.png)
