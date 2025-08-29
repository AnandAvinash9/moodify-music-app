# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Running Locally

To run this project on your local machine, please follow the steps below.

### Prerequisites

*   [Node.js](https://nodejs.org/) (v20 or later)
*   [npm](https://www.npmjs.com/) (which comes with Node.js)
*   [Git](https://git-scm.com/)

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

## Deployment with Netlify

To deploy your application to the web, you can use a platform like [Netlify](https://www.netlify.com/), which offers a great experience for Next.js applications.

### Step 1: Push Your Project to GitHub

If you haven't already, make sure your project code is pushed to a GitHub repository.

### Step 2: Deploy on Netlify

1.  **Sign up or Log in:** Go to [Netlify](https://app.netlify.com/signup) and create an account or log in with your GitHub account.

2.  **Import Project:**
    *   From your Netlify dashboard, click on **"Add new site"** and select **"Import an existing project"**.
    *   Connect to GitHub and authorize Netlify.
    *   Choose your GitHub repository from the list.

3.  **Configure Project:**
    *   Netlify will automatically detect that it's a Next.js project and set up the build commands correctly. You shouldn't need to change any build settings.
    *   Go to the **"Advanced build settings"** or **"Environment variables"** section.
    *   Click **"New variable"** to add your Gemini API key.
    *   For the **Key**, use `GEMINI_API_KEY`. For the **Value**, paste the key you got from Google AI Studio.

4.  **Deploy:**
    *   Click the **"Deploy site"** button.
    *   Netlify will start building and deploying your application. Once it's finished, you'll get a public URL where you can see your live app.

That's it! Your application will be live on the internet. Netlify will also automatically redeploy your app every time you push a new change to your GitHub repository.
