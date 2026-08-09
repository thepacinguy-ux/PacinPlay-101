# Project TODO

- [x] Add a persistent database model for shareable two-player chess matches and move state.
- [x] Implement server-side legal move validation, turn enforcement, game status, and end conditions.
- [x] Add game creation, room joining, state retrieval, and rematch APIs.
- [x] Build the mobile-first Memphis-inspired landing and game experiences.
- [x] Add a WhatsApp invitation action using the generated match link.
- [x] Render an accessible responsive chessboard with move selection and legal-move guidance.
- [x] Display live game status, player colors, check indicators, and a clear end-of-game result.
- [x] Display algebraic move history with automatic updates.
- [x] Synchronize each match rapidly through polling with refresh-safe persistence.
- [x] Surface rematch and new shareable game options after completion.
- [x] Add unit tests for move enforcement and game-state lifecycle.
- [x] Verify desktop and phone layouts, build health, and core player flows.
- [x] Add safety hardening for public match links, input handling, and client-side seat tokens.
- [x] Improve Android browser compatibility, touch ergonomics, and mobile installation metadata.
- [x] Validate the completed flow at Android phone dimensions.
- [x] Correct player labels so the joining challenger is identified accurately as White or Black.
- [x] Clarify player labels for spectators opening an already active shared game.
- [x] Add focused game lifecycle tests for creation, seat claiming, and persisted move state.
- [x] Validate the production build and desktop board layout.
- [x] Re-run the essential create, join, and move path at Android phone dimensions.

## AI Opponents Feature

- [x] Design AI move-selection strategies for each opponent personality.
- [x] Implement the AI engine with move evaluation and personality profiles.
- [x] Add opponent selection UI to the landing page.
- [x] Create single-player game flow with AI move delays and auto-play.
- [x] Test all 5 AI opponents for playability and distinct behavior.
- [x] Verify AI doesn't crash on edge cases (checkmate, stalemate, draw).


## Game Completion & Undo Features

- [x] Fix game completion detection for AI games
- [x] Implement 3-move undo system for AI opponents
- [x] Update all 7 AI opponents with new personality profiles and descriptions
- [x] Test game completion flow end-to-end
- [x] Verify undo works correctly for up to 3 moves
