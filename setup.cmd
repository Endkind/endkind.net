@echo off

IF NOT EXIST .venv (
    echo "Creating Python virtual environment..."
    python -m venv .venv
)

CALL .venv\Scripts\activate.bat
python -m pip install --upgrade pip

echo "Installing pre-commit and setting up hooks..."
pip install pre-commit
pre-commit install
IF ERRORLEVEL 1 EXIT /B 1

IF NOT EXIST node_modules (
    echo "Installing dependencies..."
    pnpm i
)

echo "Dependencies installed and pre-commit hooks configured."
