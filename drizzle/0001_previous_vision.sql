CREATE TABLE `games` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(16) NOT NULL,
	`whiteSeat` varchar(64) NOT NULL,
	`blackSeat` varchar(64),
	`fen` varchar(255) NOT NULL,
	`moveHistory` text NOT NULL,
	`turn` enum('white','black') NOT NULL DEFAULT 'white',
	`status` enum('waiting','active','checkmate','stalemate','draw') NOT NULL DEFAULT 'waiting',
	`result` varchar(100),
	`positionVersion` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `games_id` PRIMARY KEY(`id`),
	CONSTRAINT `games_code_unique` UNIQUE(`code`)
);
