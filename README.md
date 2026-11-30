# SHEild – Your Digital Safety Companion

SHEild is an AI-powered digital safety companion designed to help users identify online threats, protect their digital identity, securely manage evidence, and access safety resources.

## Features

- **Threat Scanner:** Identify and understand potential online threats.
- **Evidence Vault:** Organize and store important digital evidence.
- **Identity Protection:** Get guidance on protecting personal information.
- **Reporting & Help:** Access reporting guidance and support resources.
- **Safety Academy:** Learn about digital safety through educational content.
- **AI Voice Companion:** Interact with the safety assistant.
- **Safe Exit:** Quickly switch away from the application when needed.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Node.js
- Express.js
- Gemini API
- Lucide React

## Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

## Run Locally

Follow these steps to run the project on your computer.

**1. Clone the repository**

bash
git clone YOUR_GITHUB_REPOSITORY_URL


**2. Navigate to the project folder**

bash
cd SHEild


**3. Install dependencies**

bash
npm install


**4. Configure environment variables**

Create a `.env` file in the project root and add your Gemini API key:

env
GEMINI_API_KEY=your_api_key_here

Replace `your_api_key_here` with your own API key.

**Important:** Never upload your `.env` file or expose your API key publicly.

**5. Start the development server**

bash
npm run dev


**6. Open the application**

Visit the local URL displayed in your terminal, usually:

text
http://localhost:3000


## Build for Production

To create a production build, run:

bash
npm run build


## Project Structure

text
SHEild/
├── src/
│   ├── components/
│   ├── App.tsx
│   └── ...
├── public/
├── server.ts
├── package.json
├── vite.config.ts
├── index.html
├── .env.example
├── .gitignore
└── README.md


Security Note

- Keep API keys and sensitive credentials private.
- Do not commit `.env` files to GitHub.
- Use `.env.example` to document required environment variables without exposing secrets.

## Future Enhancements

- Enhanced AI-based threat detection.
- Improved emergency assistance and reporting workflows.
- Stronger evidence protection and secure storage.
- Additional digital safety awareness resources.

## License

This project is developed for educational and hackathon purposes.
