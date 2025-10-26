.PHONY: md stop

PORT = 3050
OS := $(shell uname 2>/dev/null || echo Windows)

md:
	@echo "Rendering html from markdown..."
ifeq ($(OS),Windows)
	@start /B python -m http.server $(PORT) >nul 2>&1
else
	@python3 -m http.server $(PORT) > /dev/null 2>&1 &
endif
	@echo "Server running on http://localhost:$(PORT)"

stop:
	@echo "Stopping server..."
ifeq ($(OS),Windows)
	@for /f "tokens=5" %p in ('netstat -aon ^| find ":%(PORT)" ^| find "LISTENING"') do taskkill /PID %p /F >nul 2>&1
else
	@-fuser -k $(PORT)/tcp
endif
