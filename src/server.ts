import { app } from "./app";
import pool from "./config/db";

const PORT = process.env.PORT || 3000

export const startServer = async() => {
    try {
        const connection = await pool.getConnection();
        connection.release();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } 
    catch(err){
        process.exit(1);
    }
};

startServer()