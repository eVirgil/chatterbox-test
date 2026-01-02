# Chatterbox TTS Full Stack Application

A full-stack application for testing and running Chatterbox TTS (Text-to-Speech) with emotion control, voice cloning, and multilingual support.

## Features

- **Basic TTS**: Convert text to speech with high-quality output
- **Emotion Control**: Adjust emotion intensity (0.0 to 1.0) for more expressive speech
- **Voice Cloning**: Clone voices from reference audio files
- **Multilingual Support**: Support for multiple languages (English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Russian)

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React + Vite + TypeScript
- **TTS Engine**: Chatterbox TTS

## Project Structure

```
chatterbox-test/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── main.py   # FastAPI application
│   │   ├── models.py # Pydantic models
│   │   ├── services/ # TTS service
│   │   └── api/      # API routes
│   └── requirements.txt
├── frontend/         # React frontend
│   └── src/
│       ├── components/
│       ├── services/
│       └── types/
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

3. Install dependencies:
```bash
# On Windows:
install.bat
# On macOS/Linux:
bash install.sh
```

**Note:** The installation script handles a build dependency issue with `pkuseg`. If you prefer to install manually:
```bash
pip install "numpy>=1.24.0,<1.26.0"
pip install --no-build-isolation chatterbox-tts
pip install -r requirements.txt
```

4. (Optional) Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

5. Run the FastAPI server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. Start both the backend and frontend servers
2. Open the frontend in your browser (`http://localhost:5173`)
3. Enter text in the text area
4. Select language and adjust emotion intensity
5. (Optional) Upload a reference audio file for voice cloning
6. Click "Generate Speech" to create audio
7. Play the generated audio using the audio player

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/tts/generate` - Generate speech from text
- `POST /api/tts/generate-with-voice` - Generate speech with voice cloning
- `GET /api/tts/languages` - Get supported languages

## Development

### Backend Development

The backend uses FastAPI with automatic API documentation. Visit `/docs` for interactive API documentation.

### Frontend Development

The frontend uses Vite for fast development with hot module replacement.

## Notes

- Chatterbox TTS may require GPU for optimal performance
- Audio files are temporarily stored during voice cloning and automatically cleaned up
- The default sample rate is 24000 Hz
- Supported audio formats for voice cloning: WAV, MP3, OGG, etc.

## License

MIT License - See Chatterbox TTS license for TTS engine details.

