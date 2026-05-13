module.exports = {
	preset: "ts-jest",
	testEnvironment: "node",
	roots: ["<rootDir>/src"],
	testMatch: ["**/?(*.)+(spec|test).[tj]s?(x)"],
	testPathIgnorePatterns: ["/node_modules/", "/dist/"],
	moduleNameMapper: {
		"^@starter-code/(.*)$": "<rootDir>/src/starter-code/$1",
		"^@utils/(.*)$": "<rootDir>/src/utils/$1",
		"^@mocks/(.*)$": "<rootDir>/src/mocks/$1",
	},
};
