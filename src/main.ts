import { createApplication } from './app.composition.ts';

const port = process.env.PORT || 3000;

const { app, close } = createApplication();

try {
    const server = app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

    server.once('close', close);
    server.on('error', (error) => {
        if (!server.listening) close();
        console.error('Error starting the server:', error);
        process.exitCode = 1;
    });
} catch (error) {
    close();
    throw error;
}

