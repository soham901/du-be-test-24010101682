import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "Soham Ticket Management System BE",
    description: "built during placement prep exam",
    externalDocs: {
      url: "api.json",
    },
  },
};

const outputFile = "./openapiv3.json";
const routes = ["./index.ts"];

swaggerAutogen(outputFile, routes, doc);
