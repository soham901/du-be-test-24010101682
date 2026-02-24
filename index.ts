import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./openapiv3.json";
import express, { Router } from "express";
const app = express();
const port = 3000;

app.use(express.json());

import { router as userRouter } from "./routes/users";
import { router as authRouter } from "./routes/auth";
import { router as ticketRouter } from "./routes/tickets";
import { router as commentRouter } from "./routes/comments";

const swaggerRouter = Router();

swaggerRouter.use("/docs", swaggerUi.serve);
swaggerRouter.use("/docs/swagger.json", (req, res) =>
  res.json(swaggerDocument),
);
swaggerRouter.get(
  "/docs",
  swaggerUi.setup(swaggerDocument, {
    customSiteTitle: "Soham Ticket Management System BE",
    swaggerOptions: {
      displayRequestDuration: true,
      url: "/api-docs/openapiv3.json",
    },
    explorer: true,
  }),
);
app.use("/", swaggerRouter);

app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/tickets", ticketRouter);
app.use("/comments", commentRouter);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
