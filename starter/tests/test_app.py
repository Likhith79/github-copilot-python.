from sudoku import CURRENT


def test_index(client):
    response = client.get('/')

    assert response.status_code == 200
    assert b'<html' in response.data or b'<body' in response.data


def test_new_game_returns_puzzle(client):
    response = client.get('/new?difficulty=medium')
    assert response.status_code == 200

    data = response.get_json()
    assert 'puzzle' in data
    assert 'solution' in data
    assert data['difficulty'] == 'medium'

    puzzle = data['puzzle']
    assert len(puzzle) == 9
    assert all(len(row) == 9 for row in puzzle)

    non_empty = sum(1 for row in puzzle for value in row if value != 0)
    assert non_empty >= 35


def test_new_game_easy_has_more_prefilled_cells(client):
    response = client.get('/new?difficulty=easy')
    assert response.status_code == 200

    data = response.get_json()
    assert data['difficulty'] == 'easy'

    puzzle = data['puzzle']
    non_empty = sum(1 for row in puzzle for value in row if value != 0)
    assert non_empty >= 45


def test_new_game_hard_has_fewer_prefilled_cells(client):
    response = client.get('/new?difficulty=hard')
    assert response.status_code == 200

    puzzle = response.get_json()['puzzle']
    non_empty = sum(1 for row in puzzle for value in row if value != 0)
    assert non_empty <= 35


def test_check_solution_returns_no_incorrect_for_valid_solution(client):
    response = client.get('/new?clues=35')
    assert response.status_code == 200

    solution = CURRENT['solution']
    response = client.post('/check', json={'board': solution})

    assert response.status_code == 200
    data = response.get_json()
    assert data['incorrect'] == []

def test_hint_returns_one_empty_cell(client):
    response = client.get('/new?difficulty=medium')
    assert response.status_code == 200

    puzzle = CURRENT['puzzle']
    empty_before = sum(1 for row in puzzle for value in row if value == 0)
    response = client.post('/hint', json={})

    assert response.status_code == 200
    data = response.get_json()
    assert data['value'] != 0
    assert 0 <= data['row'] < 9
    assert 0 <= data['col'] < 9
    assert empty_before - 1 == sum(1 for row in puzzle for value in row if value == 0)
