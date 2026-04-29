import dotenv from 'dotenv'
dotenv.config();

import express from 'express'
const app = express();

import cors from 'cors'
app.use(cors({
    origin: process.env.FRONTEND
}));


import { createServer } from 'http'

const port = process.env.PORT || 8080;

const httpServer = createServer(app);

import { Server } from 'socket.io'
const io = new Server(httpServer, {
    cors: {
        origin: "*"
    }
});

let Players = [];

io.on('connection', socket => {
    socket.emit("list_of_players", Players);
    Players.push(socket.id);

    socket.on('offer', data => {
        socket.to(data.to).emit('offer',data);
    });

    socket.on('answer', answer => {
        socket.to(answer.to).emit('answer',answer);
    });

    socket.on('disconnect', () => {
        Players.splice(Players.indexOf(socket.id), 1);
    });
});

httpServer.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});