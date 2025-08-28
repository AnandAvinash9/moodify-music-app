# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Running Locally

To run this project on your local machine, please follow the steps below.

### Prerequisites

*   [Node.js](https://nodejs.org/) (v20 or later)
*   [npm](https://www.npmjs.com/) (which comes with Node.js)

### 1. Get a Gemini API Key

This project uses the Google Gemini model for its AI features. To use it, you'll need an API key.

1.  Visit [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  Click **"Create API key"** and copy the key it generates.

### 2. Set Up Environment Variables

You need to make your API key available to the application.

1.  In the root of the project, create a new file named `.env`.
2.  Add the following line to the `.env` file, replacing `YOUR_API_KEY` with the key you just copied:

    ```
    GEMINI_API_KEY=YOUR_API_KEY
    ```

### 3. Install Dependencies

Open your terminal in the project's root directory and run the following command to install all the necessary packages:

```bash
npm install
```

### 4. Run the Development Servers

This project requires two separate processes to be running at the same time in two different terminal windows.

**Terminal 1: Start the Genkit AI Flows**

This command starts the Genkit server, which powers all the AI functionality.

```bash
npm run genkit:dev
```

**Terminal 2: Start the Next.js App**

This command starts the main web application.

```bash
npm run dev
```

Once both processes are running, you can open your web browser and navigate to [http://localhost:9002](http://localhost:9002) to see the application in action.
