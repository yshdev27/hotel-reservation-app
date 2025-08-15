import React from "react";

const generateInitialRooms = () => {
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

const getRoomCoordinates = (room) => {
    if (!room) return null;
    return { floor: room.floor, position: room.roomNum };
};

const calculateTravelTime = (roomA, roomB) => {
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

const Room = ({ room, isSelected }) => {
    const getStatusColor = () => {
        if (isSelected) return 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-lg transform scale-110 border-2 border-green-300';
        return room.isAvailable 
            ? 'bg-gradient-to-br from-blue-50 to-white text-gray-700 hover:from-blue-100 hover:to-blue-50 hover:shadow-md border border-blue-200' 
            : 'bg-gradient-to-br from-red-400 to-red-600 text-white border border-red-300';
    };

    const getIcon = () => {
        if (isSelected) return '✅';
        return room.isAvailable ? '🏠' : '🚫';
    };

    return (
        <div
            className={`w-14 h-14 m-1 flex flex-col items-center justify-center rounded-xl transition-all duration-300 cursor-pointer hover:transform hover:scale-105 ${getStatusColor()}`}
        >
            <span className="text-xs mb-1">{getIcon()}</span>
            <span className="text-xs font-bold">{room.id}</span>
        </div>
    );
};


export default function App() {
    const [allRooms, setAllRooms] = React.useState(generateInitialRooms());
    const [numToBook, setNumToBook] = React.useState(1);
    const [bookedResult, setBookedResult] = React.useState(null);
    const [errorMessage, setErrorMessage] = React.useState('');

    const availableRooms = React.useMemo(() => allRooms.filter(r => r.isAvailable), [allRooms]);

    const floors = React.useMemo(() => {
        const floorMap = new Map();
        allRooms.forEach(room => {
            if (!floorMap.has(room.floor)) {
                floorMap.set(room.floor, []);
            }
            floorMap.get(room.floor).push(room);
        });
        floorMap.forEach((rooms, floor) => {
            rooms.sort((a, b) => a.roomNum - b.roomNum);
        });
        return Array.from(floorMap.entries()).sort((a, b) => b[0] - a[0]);
    }, [allRooms]);

    const findOptimalRooms = React.useCallback((count) => {
        setErrorMessage('');
        setBookedResult(null);

        if (count > availableRooms.length) {
            setErrorMessage(`Only ${availableRooms.length} rooms are available. Cannot book ${count}.`);
            return;
        }

        let bestCombination = null;
        let minTravelTime = Infinity;

        const roomsByFloor = availableRooms.reduce((acc, room) => {
            acc[room.floor] = acc[room.floor] || [];
            acc[room.floor].push(room);
            return acc;
        }, {});

        for (const floor in roomsByFloor) {
            const floorRooms = roomsByFloor[floor].sort((a, b) => a.roomNum - b.roomNum);
            if (floorRooms.length >= count) {
                for (let i = 0; i <= floorRooms.length - count; i++) {
                    const combination = floorRooms.slice(i, i + count);
                    const travelTime = combination[combination.length - 1].roomNum - combination[0].roomNum;
                    if (travelTime < minTravelTime) {
                        minTravelTime = travelTime;
                        bestCombination = combination;
                    }
                }
            }
        }
        
        if (bestCombination) {
            setBookedResult({
                rooms: bestCombination,
                travelTime: minTravelTime,
                message: `Found optimal rooms on Floor ${bestCombination[0].floor}.`
            });
            setAllRooms(prevRooms => prevRooms.map(room => 
                bestCombination.find(br => br.id === room.id) ? { ...room, isAvailable: false } : room
            ));
            return;
        }

        const sortedAvailableRooms = [...availableRooms].sort((a, b) => a.id - b.id);

        for (let i = 0; i <= sortedAvailableRooms.length - count; i++) {
            const combination = sortedAvailableRooms.slice(i, i + count);
            const firstRoom = combination[0];
            const lastRoom = combination[combination.length - 1];
            const travelTime = calculateTravelTime(firstRoom, lastRoom);

            if (travelTime < minTravelTime) {
                minTravelTime = travelTime;
                bestCombination = combination;
            }
        }

        if (bestCombination) {
            setBookedResult({
                rooms: bestCombination,
                travelTime: minTravelTime,
                message: `Rooms spread across multiple floors to minimize travel time.`
            });
            setAllRooms(prevRooms => prevRooms.map(room => 
                bestCombination.find(br => br.id === room.id) ? { ...room, isAvailable: false } : room
            ));
        } else {
            setErrorMessage('Could not find a suitable combination of rooms.');
        }

    }, [availableRooms]);

    const handleBooking = (e) => {
        if (e) e.preventDefault();
        const count = parseInt(numToBook, 10);
        if (isNaN(count) || count < 1 || count > 5) {
            setErrorMessage('Please enter a number of rooms between 1 and 5.');
            setBookedResult(null);
            return;
        }
        findOptimalRooms(count);
    };
    
    const handleReset = () => {
        setAllRooms(generateInitialRooms());
        setBookedResult(null);
        setErrorMessage('');
        setNumToBook(1);
    };

    const handleRandom = () => {
        const randomCount = Math.floor(Math.random() * 5) + 1;
        setNumToBook(randomCount);
        setTimeout(() => findOptimalRooms(randomCount), 0);
    };

    return (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen font-sans flex flex-col items-center p-4 md:p-8">
            <header className="w-full max-w-6xl mb-8">
                 <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-center mb-6">
                    🏨 Hotel Room Reservation
                </h1>
                <div className="flex flex-wrap items-center justify-center gap-3 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20">
                    <input
                        type="number"
                        placeholder="No of Rooms"
                        value={numToBook}
                        onChange={(e) => setNumToBook(e.target.value)}
                        min="1"
                        max="5"
                        className="p-3 border-2 border-gray-200 rounded-xl w-36 text-center font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    />
                    <button
                        onClick={handleBooking}
                        className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        📅 Book Now
                    </button>
                    <button
                        onClick={handleReset}
                        className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        🔄 Reset
                    </button>
                    <button
                        onClick={handleRandom}
                        className="px-8 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        🎲 Random
                    </button>
                </div>
            </header>

            {errorMessage && (
                <div className="w-full max-w-6xl my-3 p-4 bg-red-50 text-red-700 border-l-4 border-red-400 rounded-xl shadow-lg">
                    <div className="flex items-center">
                        <span className="text-xl mr-2">⚠️</span>
                        <span className="font-medium">{errorMessage}</span>
                    </div>
                </div>
            )}

            {bookedResult && (
                 <div className="w-full max-w-6xl my-3 p-4 bg-green-50 text-green-700 border-l-4 border-green-400 rounded-xl shadow-lg">
                    <div className="flex items-center mb-2">
                        <span className="text-xl mr-2">✅</span>
                        <span className="font-bold text-lg">Booking Confirmed!</span>
                    </div>
                    <div className="ml-6">
                        <p><strong>Rooms:</strong> {bookedResult.rooms.map(r => r.id).join(', ')}</p>
                        <p><strong>Travel Time:</strong> {bookedResult.travelTime} minutes</p>
                        <p className="italic text-green-600">{bookedResult.message}</p>
                    </div>
                </div>
            )}


            <main className="flex justify-center p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20">
                <div className="flex items-center">
                    <div className="flex flex-col items-center mr-6">
                        <div className="w-4 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-lg" style={{height: `${floors.length * 60}px`}}>
                        </div>
                        <div className="mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                            🛗 Elevator
                        </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2">
                        {floors.map(([floorNumber, roomsOnFloor]) => (
                            <div key={floorNumber} className="flex items-center space-x-2">
                                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow-lg">
                                    F{floorNumber}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {roomsOnFloor.map(room => (
                                        <Room
                                            key={room.id}
                                            room={room}
                                            isSelected={bookedResult ? bookedResult.rooms.some(r => r.id === room.id) : false}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <div className="mt-6 w-full max-w-6xl">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4">
                    <h3 className="text-lg font-semibold text-gray-700 mb-3 text-center">Room Status Legend</h3>
                    <div className="flex flex-wrap justify-center gap-4">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-lg flex items-center justify-center">
                                <span className="text-xs">🏠</span>
                            </div>
                            <span className="text-sm font-medium text-gray-600">Available</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-red-600 border border-red-300 rounded-lg flex items-center justify-center">
                                <span className="text-xs">🚫</span>
                            </div>
                            <span className="text-sm font-medium text-gray-600">Occupied</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 border-2 border-green-300 rounded-lg flex items-center justify-center">
                                <span className="text-xs">✅</span>
                            </div>
                            <span className="text-sm font-medium text-gray-600">Your Booking</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
