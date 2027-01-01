import { addMatch } from "./match/match-creation";
import { deleteMatch } from "./match/match-deletion";
// Re-export all match-related functions
import { getMatches, getMatch } from "./match/match-retrieval";
import { updateMatch } from "./match/match-update";

export { getMatches, getMatch, addMatch, updateMatch, deleteMatch };
