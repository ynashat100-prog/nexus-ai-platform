#!/bin/bash
# Render build script for Backend

echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo "Creating data directory..."
mkdir -p /opt/render/project/data

echo "Build completed successfully!"
