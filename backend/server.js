import app from "./src/app.js"
import ConnectDB from "./src/DB/DB.js"
import dotenv from "dotenv"
import Medicine from "./src/model/product.model.js";


dotenv.config()

ConnectDB()

await Medicine.createIndexes();
const indexes = await Medicine.listIndexes();

console.log("Medicine indexes created");
console.log(indexes);

app.listen(process.env.PORT, () => {
    console.log('Server is running on port 3000');
}) 