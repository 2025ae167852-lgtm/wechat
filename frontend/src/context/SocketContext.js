
import React, { createContext } from 'react';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
	// Placeholder for socket logic
	return (
		<SocketContext.Provider value={{}}>
			{children}
		</SocketContext.Provider>
	);
};

export default SocketContext;
