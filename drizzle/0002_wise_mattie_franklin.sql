CREATE TABLE `aiGames` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(16) NOT NULL,
	`playerSeat` varchar(64) NOT NULL,
	`opponent` varchar(32) NOT NULL,
	`playerColor` enum('white','black') NOT NULL DEFAULT 'white',
	`fen` varchar(255) NOT NULL,
	`moveHistory` text NOT NULL,
	`turn` enum('white','black') NOT NULL DEFAULT 'white',
	`status` enum('active','checkmate','stalemate','draw') NOT NULL DEFAULT 'active',
	`result` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aiGames_id` PRIMARY KEY(`id`),
	CONSTRAINT `aiGames_code_unique` UNIQUE(`code`)
);
