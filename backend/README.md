# Backend setup

## Steps to set up

1. Clone this repository and `cd backend`
2. Install NodeJs if you don’t already have it
3. Run `npm i` to install all packages
4. Create your env file `cp .env.example .env`

---

## Development

To begin using [nodemone](https://github.com/remy/nodemon#nodemon) (the server), execute the following command:
```
npm run dev
```
Therefore, you can modify your code in real time without the need to build the backend 

## Docker Deployment

1. `docker build -t backend:v1 .`
2. `docker run -d -p 8000:8000 --env-file .env backend:v1`

## Deployment

Environment variables examples are in `.env.example`. This project needs to run on Node and needs MongoDB database.

For deployment use the following steps:

1. `npm run build`
2. `npm start`
3. Go to `http://localhost:8000/api/docs`


## Quick intro to project structure

![design](assets/design.png)

This project consists of the following layers:

- `config`: Parses all environment variables for application and database configuration
- `controllers`: Accept requests and return responses. Route definitions are made in controllers
- `db`: Database configuration, model definitions
- `services`: Business logic, connecting controllers to the database, and communicating directly with database models or external services
- `middlewares`: Express middlewares that can be used directly in Express Router in controllers
- `shared`: Shared logic and reusable code.
- `interfaces`: DTO objects and Request and Response type interfaces (TypeScript).
- `commands`: Specific commands to run the application in a different mode than or setting up database models (see package.json)
- `tests`: Tests and shared test helpers

For more info on tsoa, read here:

- https://tsoa-community.github.io/docs/

## DEV and TEST configurations

This application has two environment cofigurations:

- `.env` - DEV environment configuration
- `.env.test` - TEST environment configuration

Copy `.env.example` into `.env` and `.env.test` and modify variables for your local development environment

## Tests

Jest tests are expected soon