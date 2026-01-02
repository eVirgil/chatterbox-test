@echo off
REM Installation script for backend dependencies on Windows
REM This script handles the numpy build dependency issue with pkuseg

echo Installing numpy first...
pip install "numpy>=1.24.0,<1.26.0"

echo Installing chatterbox-tts with --no-build-isolation...
pip install --no-build-isolation chatterbox-tts

echo Installing remaining dependencies (excluding chatterbox-tts)...
REM Create a temporary requirements file without chatterbox-tts
findstr /V /C:"chatterbox-tts" requirements.txt > %TEMP%\requirements_no_chatterbox.txt
pip install -r %TEMP%\requirements_no_chatterbox.txt
del %TEMP%\requirements_no_chatterbox.txt

echo Installation complete!

