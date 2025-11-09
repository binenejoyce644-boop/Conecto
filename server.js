// ====== CONNECTO SERVER ======
const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

const PORT = process.env.PORT || 3000;

// Sert les fichiers statiques (le site web)
app.use(express.static("public"));

// Stockage temporaire (posts + utilisateurs)
let users = {};
let posts = [];

// Authentification simple (sans base de données)
io.on("connection", (socket) => {
    console.log("Nouvel utilisateur connecté");

    socket.on("register", (username) => {
        if (!users[username]) {
            users[username] = { username, followers: 0, photo: "" };
            socket.username = username;
            socket.emit("register_success", users[username]);
            io.emit("update_users", users);
        } else {
            socket.emit("register_failed", "Nom déjà utilisé");
        }
    });

    socket.on("new_post", (post) => {
        posts.push(post);
        io.emit("new_post", post);
    });

    socket.on("like_post", (index) => {
        if (posts[index]) {
            posts[index].likes++;
            io.emit("update_posts", posts);
        }
    });

    socket.on("disconnect", () => {
        if (socket.username && users[socket.username]) {
            delete users[socket.username];
            io.emit("update_users", users);
        }
    });

    // Envoie l’historique existant au nouvel utilisateur
    socket.emit("update_posts", posts);
    socket.emit("update_users", users);
});

http.listen(PORT, () => console.log(`✅ Serveur Connecto lancé sur le port ${PORT}`));