import express, { type Express, json, NextFunction, Request, Response, urlencoded } from "express"
import { type AppError } from "./error"
import apiRoutes from "./routes/index"

export const app: Express = express()

//Parse json bodies
app.use(json({ limit: "5mb"}))

//URL encoded data send by HTML forms, convert to js on req.body
app.use(urlencoded({ limit: "5mb"}))

//Forwarding
app.use("/", apiRoutes)

//Error handling
app.use((err: AppError, req: Request, res: Response, next: NextFunction) => {
    const status = err.code || 500
    const message = err.message || "Internal Server Error"
    return res.status(status).json({ message })
})