FROM node:20
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install 
COPY . .

# Ensure the environment variables are loaded
RUN npm install mongoose
RUN npm install --save-dev @types/mongoose


# Build the TypeScript code
RUN npm run build

# Expose the application port
EXPOSE 8080

# Start the application
CMD ["npm", "run", "start"]