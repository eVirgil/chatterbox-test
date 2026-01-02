#!/bin/bash
# Installation script for backend dependencies
# This script handles the numpy build dependency issue with pkuseg

set -e

echo "Installing numpy first..."
pip install "numpy>=1.24.0,<1.26.0"

echo "Installing chatterbox-tts with --no-build-isolation..."
pip install --no-build-isolation chatterbox-tts

echo "Installing remaining dependencies (excluding chatterbox-tts)..."
# Create a temporary requirements file without chatterbox-tts
grep -v "^chatterbox-tts" requirements.txt > /tmp/requirements_no_chatterbox.txt || \
  grep -v "chatterbox-tts" requirements.txt > /tmp/requirements_no_chatterbox.txt
pip install -r /tmp/requirements_no_chatterbox.txt
rm -f /tmp/requirements_no_chatterbox.txt

echo "Installation complete!"

