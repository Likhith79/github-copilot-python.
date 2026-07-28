from .logic import generate_puzzle

DIFFICULTY_CLUES = {
    'easy': 45,
    'medium': 35,
    'hard': 27,
}


def get_clue_count(difficulty='medium'):
    return DIFFICULTY_CLUES.get(difficulty.lower(), DIFFICULTY_CLUES['medium'])


def new_game(difficulty='medium'):
    clues = get_clue_count(difficulty)
    return generate_puzzle(clues)
