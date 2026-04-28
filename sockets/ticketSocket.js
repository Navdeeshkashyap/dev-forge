const registerTicketSockets = (io) => {
  io.on('connection', (socket) => {
    // Client joins a room for a specific ticket when they open its detail page.
    // Emissions targeted to this room only reach viewers of that ticket.
    socket.on('ticket:join',  (ticketId) => socket.join(`ticket:${ticketId}`));
    socket.on('ticket:leave', (ticketId) => socket.leave(`ticket:${ticketId}`));
  });
};

module.exports = registerTicketSockets;
