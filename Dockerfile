# Use official Node.js LTS image
FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy source code
COPY ./src ./src

# Copy other necessary files
COPY .env ./
COPY README.md ./

# Expose port
EXPOSE 3000

# Start the server
CMD ["node", "src/server.js"]