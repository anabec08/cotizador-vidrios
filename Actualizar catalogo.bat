@echo off
chcp 65001 >nul
title Actualizar catalogo del cotizador
cd /d "%~dp0"
echo Revisando el Excel y generando el catalogo...
echo.
python -m pip install --quiet --disable-pip-version-check openpyxl
python herramientas\actualizar_catalogo.py
echo.
pause
