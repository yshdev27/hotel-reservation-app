import React from 'react';

const Room = ({ room, isSelected }) => {
    const getStatusColor = () => {
        if (isSelected) return 'bg-blue-500 text-white';
        return room.isAvailable ? 'bg-white hover:bg-gray-100' : 'bg-red-300';
    };

    return (
        <div
            className={`w-12 h-12 m-1 flex items-center justify-center rounded-md border border-gray-400 transition-all duration-200 ${getStatusColor()}`}
        >
            <span className="text-xs font-mono">{room.id}</span>
        </div>
    );
};

export default Room;
