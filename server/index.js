// server/index.js
import fs from "fs";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });
if (fs.existsSync("./server/.env")) {
  dotenv.config({ path: "./server/.env", override: true });
}

import app from "./app.js";

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
