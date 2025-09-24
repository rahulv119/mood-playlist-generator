import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import https from "https";
import fs from "fs";
import { router } from "./router.js";

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/", router);

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(3000, () => {
  console.log("Listening on Port 3000 (HTTPS)");
});