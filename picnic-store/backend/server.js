const express = require("express");
const net = require("net");

function findAnyFreePort() {
    return new Promise((resolve) => {
        
        const ports = [3000, 4000, 5000, 6000, 7000, 8000, 9000, 9999, 12345];
        
        function tryPort(portIndex) {
            if (portIndex >= ports.length) {
                
                resolve(findRandomPort());
                return;
            }
            
            const port = ports[portIndex];
            const server = net.createServer();
            
            server.once("error", () => {
                server.close();
                tryPort(portIndex + 1);
            });
            
            server.once("listening", () => {
                server.close(() => resolve(port));
            });
            
            server.listen(port);
        }
        
        function findRandomPort() {
            const randomPort = Math.floor(Math.random() * 20000) + 10000;
            const server = net.createServer();
            
            server.once("error", () => {
                server.close();
                findRandomPort();
            });
            
            server.once("listening", () => {
                server.close(() => resolve(randomPort));
            });
            
            server.listen(randomPort);
        }
        
        tryPort(0);
    });
}

const app = express();

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    next();
});

app.get("/", (req, res) => {
    res.json({ 
        success: true,
        message: "✅ Picnic Store API работает!",
        port: PORT
    });
});

app.get("/api/products", (req, res) => {
    res.json({
        success: true,
        data: [
            { id: 1, name: "Палатка Camping Pro", price: 12990 },
            { id: 2, name: "Спальник Comfort", price: 5490 }
        ]
    });
});

let PORT;

findAnyFreePort().then(freePort => {
    PORT = freePort;
    app.listen(PORT, () => {
        console.log("=".repeat(50));
        console.log(`🚀 Сервер запущен: http://localhost:5000`);
        console.log(`📦 API: http://localhost:5000/api/products`);
        console.log("=".repeat(50));
    });
});