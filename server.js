const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 3000 });

let jugadores = {};
let puntos = [];
let jugadoresID = 0;
const maxPuntos = 50;
const longitudX = 1300;
const longitudY = 700;
const tamañoJugador = 10;

function generarPunto() {
    return {
        x: Math.random() * (longitudX - 40) + 20,
        y: Math.random() * (longitudY - 40) + 20,
    };
}

for (let i = 0; i < maxPuntos; i++) {
    puntos.push(generarPunto());
}

function colision(jugador, punto) {
    const distancia = Math.sqrt((jugador.x - punto.x) ** 2 + (jugador.y - punto.y) ** 2);
    return distancia < jugador.tamaño + 2;
}

// function colisionJugador(jugador, jugadores) {
//     for (let id = 0; id < jugadores.length; id++) {
//         const distancia = Math.sqrt((jugador.x - jugadores[id].x) ** 2 + (jugador.y - jugadores[id].y) ** 2);
//         console.log('COMIDA?')
//         return distancia < 15;
//     }
// }

wss.on('connection', (ws) => {
    const id = jugadoresID++;
    
    const x = Math.random() * (longitudX - 40) + 20;
    const y = Math.random() * (longitudY - 40) + 20;
    jugadores[id] = {id: id, x: x, y: y, tamaño: tamañoJugador };

    console.log(`Jugador ${id} conectado...`);

    ws.send(JSON.stringify({ id, jugadores, puntos }));

    ws.on('message', (data) => {
        
        try {
            const mov = JSON.parse(data);
            if (jugadores[mov.id]) {
                jugadores[mov.id].x += mov.x;
                jugadores[mov.id].y += mov.y;

                for (let i = 0; i < puntos.length; i++) {
                    if (colision(jugadores[mov.id], puntos[i])) {
                        puntos[i] = generarPunto();
                        jugadores[mov.id].tamaño = jugadores[mov.id].tamaño + 10;
                    }
                }

                // if(colisionJugador(jugadores[mov.id], jugadores)){
                //     console.log('EL JUGADOR HA SIDO COMIDO...')
                //     wss.terminate()
                // }

                broadcastPosition();
            }
        } catch (e) {
            console.log('Error al procesar los datos: ', e);
        }
    });

    ws.on('close', () => {
        console.log(`Jugador ${id} se ha desconectado...`);
        delete jugadores[id];
        broadcastPosition();
    });

    function broadcastPosition() {
        const message = JSON.stringify({ jugadores, puntos });
        wss.clients.forEach(client => {
            if (client.readyState == WebSocket.OPEN) {
                client.send(message);
            }
        });
        if (jugadores[id].tamaño > 800) {
            ws.send(JSON.stringify({ message: 'Juego terminado', id: jugadores[id] }));
            return;
        }
    }
});

console.log(`Servidor ejecutándose en el puerto 3000`);