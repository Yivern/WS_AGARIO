const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let jugadores = {};
let puntos = [];
let jugadorId = null;
let socket = null;

const velocidad = 3;
const tamaño = 10;

function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let id in jugadores) {
        const jugador = jugadores[id];
        ctx.beginPath();
        ctx.arc(jugador.x, jugador.y, jugador.tamaño, 0, Math.PI * 2);
        ctx.fillStyle = (id == jugadorId) ? 'blue' : 'red';
        ctx.fill();
        ctx.closePath();
    }

    puntos.forEach(punto => {
        ctx.beginPath();
        ctx.arc(punto.x, punto.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = 'green';
        ctx.fill();
        ctx.closePath();
    });
}

function conexionServer() {
    socket = new WebSocket('https://x6g837k2-3000.use2.devtunnels.ms/');

    socket.addEventListener('open', (event) => {
        console.log('Conectado al servidor WebSocket');
    });

    socket.addEventListener('message', (event) => {
        const data = JSON.parse(event.data);
        console.log(data)

        if (data.message) {
            alert(`El jugador ${data.id.id} ha ganado`)
            return;
        }

        if (data.id != undefined) {
            jugadorId = data.id;
        }

        jugadores = data.jugadores;
        puntos = data.puntos;
        dibujar();
    });

    socket.addEventListener('error', (event) => {
        console.error('Error en la conexión con el servidor WebSocket:', event);
    });
}

document.addEventListener('keydown', (event) => {
    if (jugadorId == null) return;

    let dx = 0, dy = 0;

    if (event.key === 'ArrowUp') dy = -velocidad;
    if (event.key === 'ArrowDown') dy = velocidad;
    if (event.key === 'ArrowLeft') dx = -velocidad;
    if (event.key === 'ArrowRight') dx = velocidad;

    if (dx !== 0 || dy !== 0) {
        socket.send(JSON.stringify({ id: jugadorId, x: dx, y: dy, tamaño: tamaño }));

        jugadores[jugadorId].x += dx;
        jugadores[jugadorId].y += dy;

        dibujar();
    }
});

conexionServer();
