export const generateInitialRooms = () => {
    const rooms = [];

    for (let floor = 1; floor <= 9; floor++) {
        for (let roomNum = 1; roomNum <= 10; roomNum++) {
            rooms.push({ id: floor * 100 + roomNum, floor, roomNum, isAvailable: true });
        }
    }
    for (let roomNum = 1; roomNum <= 7; roomNum++) {
        rooms.push({ id: 1000 + roomNum, floor: 10, roomNum, isAvailable: true });
    }
    const unavailableRooms = [103, 104, 205, 206, 207, 301, 308, 404, 501, 502, 503, 509, 606, 701, 802, 903, 1004];
    return rooms.map(room => unavailableRooms.includes(room.id) ? { ...room, isAvailable: false } : room);
};

export const getRoomCoordinates = (room) => {
    if (!room) return null;
    return { floor: room.floor, position: room.roomNum };
};

export const calculateTravelTime = (roomA, roomB) => {
    const coordsA = getRoomCoordinates(roomA);
    const coordsB = getRoomCoordinates(roomB);

    if (!coordsA || !coordsB) return Infinity;

    const verticalTime = Math.abs(coordsA.floor - coordsB.floor) * 2;
    
    if (coordsA.floor === coordsB.floor) {
        return Math.abs(coordsA.position - coordsB.position);
    }

    const horizontalTimeA = coordsA.position - 1;
    const horizontalTimeB = coordsB.position - 1;

    return verticalTime + horizontalTimeA + horizontalTimeB;
};
