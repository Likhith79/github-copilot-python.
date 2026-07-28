from sudoku.logic import generate_puzzle, has_unique_solution


def test_generate_puzzle_produces_valid_puzzle_and_solution():
    puzzle, solution = generate_puzzle(clues=35)

    assert len(puzzle) == 9
    assert all(len(row) == 9 for row in puzzle)
    assert len(solution) == 9
    assert all(len(row) == 9 for row in solution)

    assert any(cell == 0 for row in puzzle for cell in row)
    assert all(1 <= cell <= 9 for row in solution for cell in row)

    def is_unit_valid(unit):
        return sorted(unit) == list(range(1, 10))

    for row in solution:
        assert is_unit_valid(row)

    for col in zip(*solution):
        assert is_unit_valid(col)

    for box_row in range(0, 9, 3):
        for box_col in range(0, 9, 3):
            box = [solution[r][c] for r in range(box_row, box_row + 3) for c in range(box_col, box_col + 3)]
            assert is_unit_valid(box)


def test_generate_puzzle_has_unique_solution():
    puzzle, solution = generate_puzzle(clues=35)
    assert has_unique_solution(puzzle)
