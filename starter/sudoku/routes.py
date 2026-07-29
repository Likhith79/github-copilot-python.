from flask import render_template, jsonify, request

from .puzzle import new_game as build_puzzle
from .validator import find_incorrect_cells
from .logic import SIZE


def register_routes(app, current):
    @app.route('/')
    def index():
        return render_template('index.html')

    @app.route('/new')
    def new_game():
        difficulty = request.args.get('difficulty', 'medium')
        puzzle, solution = build_puzzle(difficulty)
        current['puzzle'] = puzzle
        current['solution'] = solution
        return jsonify({'puzzle': puzzle, 'solution': solution, 'difficulty': difficulty})

    @app.route('/check', methods=['POST'])
    def check_solution():
        data = request.json or {}
        board = data.get('board')
        solution = current.get('solution')
        if solution is None:
            return jsonify({'error': 'No game in progress'}), 400
        incorrect = find_incorrect_cells(board, solution)
        return jsonify({'incorrect': incorrect, 'solution': solution})

    @app.route('/hint', methods=['POST'])
    def hint():
        puzzle = current.get('puzzle')
        solution = current.get('solution')
        if solution is None or puzzle is None:
            return jsonify({'error': 'No game in progress'}), 400

        for row in range(SIZE):
            for col in range(SIZE):
                if puzzle[row][col] == 0:
                    value = solution[row][col]
                    puzzle[row][col] = value
                    current['puzzle'] = puzzle
                    return jsonify({'row': row, 'col': col, 'value': value})

        return jsonify({'error': 'No empty cells available'}), 400
