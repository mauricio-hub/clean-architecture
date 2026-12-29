import express from "express";
import type { Router } from "express";
import { errorHandler } from "../http/error-handler.ts";

export function createExpressApp(router:Router) {
    const app = express();
    //desactiva la cabecera x-powered-by para mejorar la seguridad
    app.disable('x-powered-by'); 
    
    app.use(router);


    app.use((_request,response)=>{

        response.status(404).json({message:"Not Found"});
    });

    
    app.use( errorHandler)
    
    return app;
}

