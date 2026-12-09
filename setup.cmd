@echo off

IF NOT EXIST .venv (
    echo "Creating Python virtual environment..."
    python -m venv .venv
    IF ERRORLEVEL 1 EXIT /B 1
)

CALL .venv\Scripts\activate.bat
IF ERRORLEVEL 1 EXIT /B 1
python -m pip install --upgrade pip
IF ERRORLEVEL 1 EXIT /B 1

echo "Installing pre-commit and setting up hooks..."
pip install pre-commit
IF ERRORLEVEL 1 EXIT /B 1
pre-commit install
IF ERRORLEVEL 1 EXIT /B 1

IF NOT EXIST node_modules (
    echo "Installing dependencies..."
    CALL pnpm i
    IF ERRORLEVEL 1 EXIT /B 1
)

echo "Dependencies installed and pre-commit hooks configured."
