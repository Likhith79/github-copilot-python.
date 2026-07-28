def find_incorrect_cells(board, solution):
    incorrect = []
    for i in range(len(solution)):
        for j in range(len(solution[i])):
            if board[i][j] != solution[i][j]:
                incorrect.append([i, j])
    return incorrect
