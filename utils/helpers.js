/**
 * Genereer een willekeurige alfanumerieke code
 * @param {number} length - Lengte van de code
 * @returns {string} - Willekeurige alfanumerieke code
 */
export const generateRandomCode = (length = 6) => {
	const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Vergelijkbare tekens verwijderd
	let result = "";
	for (let i = 0; i < length; i++) {
		result += characters.charAt(Math.floor(Math.random() * characters.length));
	}
	return result;
};
