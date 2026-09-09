# Start from a small official Node.js image
FROM node:20-alpine

# Set the working folder inside the container
WORKDIR /app

# Copy package.json first (for faster rebuilds), then install dependencies
COPY package.json .
RUN npm install

# Copy the rest of our backend code
COPY . .

# Tell Docker this container listens on port 5000
EXPOSE 5000

# The command that starts the backend when the container runs
CMD ["npm", "start"]
