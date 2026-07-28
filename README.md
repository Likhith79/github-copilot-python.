# Sudoku Game using Flask & GitHub Copilot

A modern Sudoku web application built with **Python Flask** and enhanced using **GitHub Copilot**. The project refactors a legacy Sudoku implementation into a modular, responsive application with improved game logic, UI, and user experience.

---

## Running Tests

Activate the virtual environment

source starter/.venv/bin/activate

Install development dependencies

pip install -r requirements-dev.txt

Run tests

python3 -m pytest -q



## Features

- ✅ Valid Sudoku puzzle generation
- ✅ Unique solution validation
- ✅ Difficulty levels (Easy, Medium, Hard)
- ✅ Locked prefilled cells
- ✅ Live input validation
- ✅ Check Puzzle button
- ✅ Hint button
- ✅ Timer
- ✅ Dark/Light Mode
- ✅ Responsive layout
- ✅ Modern UI
- ✅ Top 10 Leaderboard
- ✅ Local Storage support
- ✅ Player name entry after completing the puzzle
- ✅ Congratulations message on successful completion

---

## Technologies Used

- Python 3
- Flask
- HTML5
- CSS3
- JavaScript (ES6)
- GitHub Copilot
- Pytest

---

## Installation

### Clone the repository

```bash
git clone https://github.com/<your-username>/github-copilot-python.git
cd github-copilot-python
```

### Create a virtual environment

```bash
python3 -m venv .venv
```

### Activate the environment

macOS / Linux

```bash
source .venv/bin/activate
```

Windows

```bash
.venv\Scripts\activate
```

### Install dependencies

```bash
pip install -r starter/requirements.txt
pip install -r requirements-dev.txt
```

---

## Running the Application

```bash
cd starter
python app.py
```

Open your browser and visit

```
http://127.0.0.1:5000
```

---

## Running Tests

From the project root:

```bash
python3 -m pytest -q
```

Example output

```
7 passed in 0.3s
```

---

## Project Structure

```
github-copilot-python
│
├── instruction.md
├── pytest.ini
├── requirements-dev.txt
├── README.md
├── Screenshots
│
└── starter
    ├── app.py
    ├── requirements.txt
    ├── sudoku
    │   ├── __init__.py
    │   ├── logic.py
    │   ├── puzzle.py
    │   ├── routes.py
    │   └── validator.py
    │
    ├── static
    │   ├── main.js
    │   └── styles.css
    │
    ├── templates
    │   └── index.html
    │
    └── tests
```

---

## GitHub Copilot Usage

GitHub Copilot was used throughout the project to:

- Set up the Pytest testing framework
- Refactor legacy Flask code into reusable modules
- Generate Sudoku puzzles with a unique solution
- Implement difficulty levels
- Add live validation
- Build the Hint feature
- Create the Check Puzzle functionality
- Implement the timer
- Add the Top 10 Leaderboard
- Store leaderboard data using Local Storage
- Improve responsiveness and styling
- Implement Dark Mode
- Assist with debugging and code improvements

---

## Screenshots

The **Screenshots** folder includes Copilot conversations for:

- Testing framework setup
- Unique solution generation
- Difficulty selector
- Hint implementation
- Check Puzzle implementation
- Leaderboard with Local Storage
- Dark Mode
- Responsive UI
- Styling improvements
- Rejected Copilot suggestion

---

## Future Improvements

- Note Mode (Pencil Marks)
- Solver Animation
- Accessibility (WCAG 2.1 AA)
- Number Usage Tracking
- Keyboard Navigation
- Sound Effects

---

## Author

**Shreyea Vemula**

Built as part of the **Udacity GitHub Copilot Python Project**.