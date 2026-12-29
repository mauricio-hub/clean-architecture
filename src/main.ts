import { createApp } from "./app.composition.ts";



const port = process.env.PORT || 3000;

const server = createApp().listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

//TODO: crear la app de express



// manejar errores de express
server.on("error", (error) => {
    console.error("Error starting the server:", error);
    process.exitCode = 1;
});

