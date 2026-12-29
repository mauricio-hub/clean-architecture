import { Router } from "express";
import { createExpressApp } from "./server/presentation/config/express.config.ts";
import { createPublicRouter } from "./server/presentation/routes/public.routes.ts";





export function createApp() {

    // Initialize repositories
    
    // Initialize use cases

    // Initialize controllers
    
    const router = Router();

    router.use("/", createPublicRouter());

    //TODO: /users
    //TODO: /payments
    


    return createExpressApp(router);

}
