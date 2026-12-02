# macOS development setup

The project now supports the Apple Silicon macOS environment used for CW2 testing.

## Install MongoDB Community and Python dependencies

The one-command setup creates the macOS Python environment and installs MongoDB Community.

```bash
./SETUP_MACOS.sh
```

The underlying Homebrew commands are:

```bash
brew tap mongodb/brew
brew install mongodb-community@8.0
```

The scripts use the Homebrew `mongod` executable and keep the local database under `runtime/mongodb_mac`. MongoDB binds to `127.0.0.1:27018`, which matches the Flask configuration already used by the project.

## Start the synthetic demo

From the project root:

```bash
./START_DEMO_MAC.sh
```

This starts MongoDB when needed, seeds the isolated `brainage_demo` database when it is empty, and starts the Flask API at `http://127.0.0.1:5001`.

Demo accounts are `demo.admin / DemoAdmin!2026` and `demo.researcher / DemoResearch!2026`.

## Start the real-data API

```bash
./START_PROJECT_MAC.sh
```

The real-data API uses `brainage_connect` at `http://127.0.0.1:5050` because macOS may reserve port 5000 for AirPlay Receiver. Set `PORT=5000` when starting the script if that port is free. It does not seed or overwrite the database.

## Stop local services

```bash
./STOP_PROJECT_MAC.sh
```

The stop script terminates the project API listeners on ports 5000 and 5001 and shuts down the MongoDB process on port 27018. It preserves `runtime/mongodb_mac` for the next run.

## Angular front end

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://127.0.0.1:4200`. The development Angular environment points to the synthetic API on port 5001.
